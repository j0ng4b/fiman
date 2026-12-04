import type { SQL, SQLWrapper } from 'drizzle-orm';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gte, isNotNull, lt, lte, sql } from 'drizzle-orm';
import { QueryBuilder } from 'drizzle-orm/pg-core';

import type { EntryType } from '../common/dto.ts';
import type { Database, DbTransaction } from '../database/database.types.ts';
import { AccountNotFoundError } from '../accounts/accounts.exceptions.ts';
import { accountsTable } from '../accounts/accounts.schema.ts';
import { DATABASE } from '../database/database.constants.ts';
import { transactionsTable } from '../transactions/transactions.schema.ts';
import { transfersTable } from '../transfers/transfers.schema.ts';

import type {
    DailyViewQuery,
    MonthlyViewQuery,
    YearlyViewQuery,
} from './views.dto.ts';
import type { Balance, PeriodEntry, PeriodView } from './views.types.ts';

type AmountColumn =
    | 'confirmedIncome'
    | 'confirmedExpense'
    | 'plannedIncome'
    | 'plannedExpense'
    | 'transfersReceived'
    | 'transfersSent';

type PeriodTotals = { period: string } & Record<AmountColumn, number>;

type PeriodGranularity = 'day' | 'month' | 'year';

const PERIOD_FORMAT: Record<PeriodGranularity, string> = {
    day: 'YYYY-MM-DD',
    month: 'YYYY-MM',
    year: 'YYYY',
};

/** The amount when the transaction has the given type, 0 otherwise. */
function whenType(type: EntryType, amount: SQLWrapper): SQL<number> {
    return sql<number>`CASE
        WHEN ${transactionsTable.type} = ${type} THEN ${amount}
        ELSE 0
    END`;
}

/** Sum of an expression, as a number. */
function total(expression: SQLWrapper): SQL<number> {
    return sql<number>`COALESCE(SUM(${expression}), 0)`.mapWith(Number);
}

/**
 * Returns the date corresponding to the start of the period containing the
 * given date, according to the view granularity.
 *
 * @param granularity - Granularity of the view.
 * @param date - Date of the movement.
 *
 * @returns The start date of the corresponding period.
 */
function startOfPeriod(granularity: PeriodGranularity, date: SQLWrapper) {
    if (granularity === 'day') {
        return date;
    }

    return sql`
        date_trunc(
            ${sql.raw(`'${granularity}'`)},
            ${date}::timestamp
        )::date
    `;
}

/**
 * Columns of a movement, always in the same order.
 *
 * @param occurredOn - Day the movement counts on.
 * @param amounts - The amounts the movement carries; the others are zero.
 */
function movementFields(
    occurredOn: SQLWrapper,
    amounts: Partial<Record<AmountColumn, SQLWrapper>>,
) {
    const amount = (column: AmountColumn) => amounts[column] ?? sql<number>`0`;

    return {
        occurredOn: sql<string>`${occurredOn}`.as('occurred_on'),

        confirmedIncome: sql<number>`${amount('confirmedIncome')}`.as(
            'confirmed_income',
        ),

        confirmedExpense: sql<number>`${amount('confirmedExpense')}`.as(
            'confirmed_expense',
        ),

        plannedIncome: sql<number>`${amount('plannedIncome')}`.as(
            'planned_income',
        ),

        plannedExpense: sql<number>`${amount('plannedExpense')}`.as(
            'planned_expense',
        ),

        transfersReceived: sql<number>`${amount('transfersReceived')}`.as(
            'transfers_received',
        ),

        transfersSent: sql<number>`${amount('transfersSent')}`.as(
            'transfers_sent',
        ),
    };
}

/**
 * Every movement of an account as one row per event, with the amount in the
 * column that says what it is. The branches follow the rules:
 *
 * 1. Realized transactions, with the realized amount: on the realized date in the
 *    daily view (RN-036), on the accounting month otherwise (RN-037).
 * 2. Reversals, on the reversal date, as a negative adjustment (RN-035 and
 *    RN-040). The original transaction keeps its own period.
 * 3. Planned transactions: on the due date in the daily view (overdue ones stay
 *    there, RN-034), on the accounting month otherwise.
 * 4. Transfers received and 5. sent, on the transfer date (RN-038).
 *
 * Canceled transactions appear in none of them (RN-020).
 *
 * All movement dates are normalized to the start of their respective periods,
 * according to the view granularity.
 *
 * @param accountId - ID of the account.
 * @param granularity - Granularity of the view.
 *
 * @returns A CTE named `movements`.
 */
function movementsOf(accountId: number, granularity: PeriodGranularity) {
    const t = transactionsTable;
    const tf = transfersTable;
    const qb = new QueryBuilder();

    const realizedOn =
        granularity === 'day' ? t.transactionDate : t.accountingMonth;
    const plannedOn = granularity === 'day' ? t.dueDate : t.accountingMonth;

    const realized = qb
        .select(
            movementFields(startOfPeriod(granularity, realizedOn), {
                confirmedIncome: whenType('I', t.paidAmount),
                confirmedExpense: whenType('E', t.paidAmount),
            }),
        )
        .from(t)
        .where(and(eq(t.accountId, accountId), eq(t.status, 'C')));

    const reversals = qb
        .select(
            movementFields(startOfPeriod(granularity, t.reversalDate), {
                confirmedIncome: whenType('I', sql`-${t.paidAmount}`),
                confirmedExpense: whenType('E', sql`-${t.paidAmount}`),
            }),
        )
        .from(t)
        .where(
            and(
                eq(t.accountId, accountId),
                eq(t.status, 'C'),
                isNotNull(t.reversalDate),
            ),
        );

    const planned = qb
        .select(
            movementFields(startOfPeriod(granularity, plannedOn), {
                plannedIncome: whenType('I', t.amount),
                plannedExpense: whenType('E', t.amount),
            }),
        )
        .from(t)
        .where(and(eq(t.accountId, accountId), eq(t.status, 'P')));

    const received = qb
        .select(
            movementFields(startOfPeriod(granularity, tf.date), {
                transfersReceived: tf.amount,
            }),
        )
        .from(tf)
        .where(eq(tf.toAccountId, accountId));

    const sent = qb
        .select(
            movementFields(startOfPeriod(granularity, tf.date), {
                transfersSent: tf.amount,
            }),
        )
        .from(tf)
        .where(eq(tf.fromAccountId, accountId));

    return qb
        .$with('movements')
        .as(
            realized
                .unionAll(reversals)
                .unionAll(planned)
                .unionAll(received)
                .unionAll(sent),
        );
}

/**
 * Walks the periods in order, accumulating the balance from the opening one.
 *
 * The result of a period is income minus expense; transfers are not income nor
 * expense, so they only move the balance (RN-039).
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
     * Monthly view of an account (RN-037): the movements of each month in a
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
     * Yearly view of an account (RN-037): the movements of each year in a
     * period, by accounting month.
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
        granularity: PeriodGranularity,
        bounds: { from: string; to: string },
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
