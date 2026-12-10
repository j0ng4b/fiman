import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gte, lt, lte, sql } from 'drizzle-orm';

import type { MovementAmountColumn } from '../balance/balance.queries.ts';
import type { Balance, BalanceGranularity } from '../balance/balance.types.ts';
import type { IsoDate } from '../common/dates.ts';
import type { Database, DbTransaction } from '../database/database.types.ts';
import { AccountNotFoundError } from '../accounts/accounts.exceptions.ts';
import { accountsTable } from '../accounts/accounts.schema.ts';
import { movementsOf } from '../balance/balance.queries.ts';
import { total } from '../common/sql.ts';
import { DATABASE } from '../database/database.constants.ts';

import type {
    DailyViewQuery,
    MonthlyViewQuery,
    YearlyViewQuery,
} from './views.dto.ts';
import type { PeriodEntry, PeriodView } from './views.types.ts';

type PeriodTotals = { period: string } & Record<MovementAmountColumn, number>;

const PERIOD_FORMAT: Record<BalanceGranularity, string> = {
    day: 'YYYY-MM-DD',
    month: 'YYYY-MM',
    year: 'YYYY',
};

/**
 * Walks the periods in order, accumulating the balance from the opening one.
 *
 * The result of a period is income minus expense; transfers are not income nor
 * expense, so they only move the balance (RN-074 and RN-075).
 *
 * @param opening - Balance at the end of the period before the first one.
 * @param rows - Totals per period, in chronological order.
 *
 * @returns One entry per period, with the balance at the end of it.
 */
function accumulate(
    opening: Balance,
    rows: readonly PeriodTotals[],
): PeriodEntry[] {
    let confirmed = opening.confirmed;
    let projected = opening.projected;

    return rows.map((row): PeriodEntry => {
        const transfers = row.transfersReceived - row.transfersSent;
        const confirmedResult = row.confirmedIncome - row.confirmedExpense;
        const plannedResult =
            confirmedResult + row.plannedIncome - row.plannedExpense;

        confirmed += confirmedResult + transfers;
        projected += plannedResult + transfers;

        return {
            period: row.period,

            confirmed: {
                income: row.confirmedIncome,
                expense: row.confirmedExpense,
            },

            planned: {
                income: row.plannedIncome,
                expense: row.plannedExpense,
            },

            transfers: {
                received: row.transfersReceived,
                sent: row.transfersSent,
            },

            result: {
                confirmed: confirmedResult,
                projected: plannedResult,
            },

            balance: {
                confirmed,
                projected,
            },
        };
    });
}

@Injectable()
export class ViewsService {
    constructor(@Inject(DATABASE) private readonly db: Database) {}

    /**
     * Daily view of an account (RN-036): the movements of each day in a period,
     * by the dates of the money.
     *
     * @param userId - ID of the account owner.
     * @param accountId - ID of the account.
     * @param query - Period of the view, as dates.
     *
     * @returns The opening balance and one entry per day with movements.
     *
     * @throws {AccountNotFoundError} - If the account does not exist or does
     *   not belong to the user.
     */
    async daily(
        userId: number,
        accountId: number,
        query: DailyViewQuery,
    ): Promise<PeriodView> {
        return this.view(userId, accountId, 'day', query);
    }

    /**
     * Monthly view of an account (RN-069): the movements of each month in a
     * period, by accounting month.
     *
     * @param userId - ID of the account owner.
     * @param accountId - ID of the account.
     * @param query - Period of the view, as `YYYY-MM`.
     *
     * @returns The opening balance and one entry per month with movements.
     *
     * @throws {AccountNotFoundError} - If the account does not exist or does
     *   not belong to the user.
     */
    async monthly(
        userId: number,
        accountId: number,
        query: MonthlyViewQuery,
    ): Promise<PeriodView> {
        return this.view(userId, accountId, 'month', {
            from: `${query.from}-01`,
            to: `${query.to}-01`,
        });
    }

    /**
     * Yearly view of an account (RN-070): the movements of each year in a
     * period, by the year of the accounting month.
     *
     * @param userId - ID of the account owner.
     * @param accountId - ID of the account.
     * @param query - Period of the view, as years.
     *
     * @returns The opening balance and one entry per year with movements.
     *
     * @throws {AccountNotFoundError} - If the account does not exist or does
     *   not belong to the user.
     */
    async yearly(
        userId: number,
        accountId: number,
        query: YearlyViewQuery,
    ): Promise<PeriodView> {
        return this.view(userId, accountId, 'year', {
            from: `${query.from}-01-01`,
            to: `${query.to}-01-01`,
        });
    }

    /**
     * Builds a view at the given granularity.
     *
     * @param userId - ID of the account owner.
     * @param accountId - ID of the account.
     * @param granularity - Size of the periods.
     * @param bounds - First and last period, as the first day of each.
     *
     * @returns The opening balance and one entry per period with movements.
     *
     * @throws {AccountNotFoundError} - If the account does not exist or does
     *   not belong to the user.
     */
    private async view(
        userId: number,
        accountId: number,
        granularity: BalanceGranularity,
        bounds: { from: IsoDate; to: IsoDate },
    ): Promise<PeriodView> {
        return await this.db.transaction(
            async (tx: DbTransaction) => {
                const [account] = await tx
                    .select({ initialBalance: accountsTable.initialBalance })
                    .from(accountsTable)
                    .where(
                        and(
                            eq(accountsTable.userId, userId),
                            eq(accountsTable.id, accountId),
                        ),
                    );

                if (!account) {
                    throw new AccountNotFoundError(accountId);
                }

                const movements = movementsOf(accountId, granularity);

                // Everything before the period.
                const [before] = await tx
                    .with(movements)
                    .select({
                        confirmed: total(sql<number>`
                              ${movements.confirmedIncome}
                            + ${movements.transfersReceived}
                            - ${movements.confirmedExpense}
                            - ${movements.transfersSent}
                        `),
                        projected: total(sql<number>`
                              ${movements.confirmedIncome}
                            + ${movements.plannedIncome}
                            + ${movements.transfersReceived}
                            - ${movements.confirmedExpense}
                            - ${movements.plannedExpense}
                            - ${movements.transfersSent}
                        `),
                    })
                    .from(movements)
                    .where(lt(movements.occurredOn, bounds.from));

                if (!before) {
                    throw new Error('Opening balance query returned no row');
                }

                const rows = await tx
                    .with(movements)
                    .select({
                        period: sql<string>`to_char(
                            ${movements.occurredOn},
                            ${PERIOD_FORMAT[granularity]}
                        )`,

                        confirmedIncome: total(movements.confirmedIncome),
                        confirmedExpense: total(movements.confirmedExpense),
                        plannedIncome: total(movements.plannedIncome),
                        plannedExpense: total(movements.plannedExpense),
                        transfersReceived: total(movements.transfersReceived),
                        transfersSent: total(movements.transfersSent),
                    })
                    .from(movements)
                    .where(
                        and(
                            gte(movements.occurredOn, bounds.from),
                            lte(movements.occurredOn, bounds.to),
                        ),
                    )
                    .groupBy(movements.occurredOn)
                    .orderBy(movements.occurredOn);

                const opening: Balance = {
                    confirmed: account.initialBalance + before.confirmed,
                    projected: account.initialBalance + before.projected,
                };

                return {
                    accountId,
                    from: bounds.from,
                    to: bounds.to,

                    opening,
                    periods: accumulate(opening, rows),
                };
            },

            {
                isolationLevel: 'repeatable read',
                accessMode: 'read only',
            },
        );
    }
}
