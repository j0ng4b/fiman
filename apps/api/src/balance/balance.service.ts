import type { SQL, SQLWrapper } from 'drizzle-orm';
import { Inject, Injectable } from '@nestjs/common';
import { lt, lte, sql } from 'drizzle-orm';

import type { Account } from '../accounts/accounts.schema.ts';
import type { IsoDate } from '../common/dates.ts';
import type { Database, DbExecutor } from '../database/database.types.ts';
import { today } from '../common/dates.ts';
import { total } from '../common/sql.ts';
import { DATABASE } from '../database/database.constants.ts';

import type { Balance, BalanceGranularity } from './balance.types.ts';
import { movementsOf } from './balance.queries.ts';

type AccountRef = Pick<Account, 'id' | 'initialBalance'>;

@Injectable()
export class BalanceService {
    constructor(@Inject(DATABASE) private readonly db: Database) {}

    /**
     * Returns the balance at the start of a period: the initial balance plus
     * every movement placed before it (the base of RN-074 and RN-075).
     *
     * @param account - Account used to calculate the opening balance.
     * @param granularity - Granularity used to place the movements.
     * @param date - First day of the period being opened, exclusive. It must be
     *   the start of a period of the given granularity.
     * @param executor - Database or transaction executor.
     *
     * @returns The confirmed and projected balances immediately before the
     *   date.
     */
    async getOpening(
        account: AccountRef,
        granularity: BalanceGranularity,
        date: IsoDate,
        executor: DbExecutor = this.db,
    ): Promise<Balance> {
        const sum = await this.sumMovements(
            executor,
            account.id,
            granularity,
            (occurredOn) => lt(occurredOn, date),
        );

        return {
            confirmed: account.initialBalance + sum.confirmed,
            projected: account.initialBalance + sum.projected,
        };
    }

    /**
     * Returns the current balance of an account (RN-033) up to today.
     *
     * NOTE: A reversed transaction stops counting from the reversal date
     * (RN-067).
     *
     * @param account - Account used to calculate the current balance.
     * @param executor - Database or transaction executor.
     *
     * @returns The current balance of the account.
     */
    async getCurrent(
        account: AccountRef,
        executor: DbExecutor = this.db,
    ): Promise<number> {
        const { confirmed } = await this.sumMovements(
            executor,
            account.id,
            'day',
            (occurredOn) => lte(occurredOn, today()),
        );

        return account.initialBalance + confirmed;
    }

    /**
     * Returns the projected balance of an account at a date (RN-034).
     *
     * NOTE: Overdue ones stay on their due date.
     *
     * @param account - Account used to calculate the projected balance.
     * @param date - Date of the projection, inclusive.
     * @param executor - Database or transaction executor.
     *
     * @returns The projected balance of the account at the date.
     */
    async getProjected(
        account: AccountRef,
        date: IsoDate,
        executor: DbExecutor = this.db,
    ): Promise<number> {
        const { projected } = await this.sumMovements(
            executor,
            account.id,
            'day',
            (occurredOn) => lte(occurredOn, date),
        );

        return account.initialBalance + projected;
    }

    /**
     * Sums the movements of an account that satisfy a condition on their date.
     *
     * @param executor - Database or transaction executor.
     * @param accountId - ID of the account.
     * @param granularity - Granularity used to place the movements on the
     *   calendar.
     * @param until - Builds the condition over the movement date, which is
     *   already placed by the granularity.
     *
     * @returns The confirmed and projected sums, without the initial balance.
     */
    private async sumMovements(
        executor: DbExecutor,
        accountId: number,
        granularity: BalanceGranularity,
        until: (occurredOn: SQLWrapper) => SQL,
    ): Promise<Balance> {
        const movements = movementsOf(accountId, granularity);

        const [row] = await executor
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
                    + ${movements.transfersReceived}
                    + ${movements.plannedIncome}
                    - ${movements.confirmedExpense}
                    - ${movements.transfersSent}
                    - ${movements.plannedExpense}
                `),
            })
            .from(movements)
            .where(until(movements.occurredOn));

        if (!row) {
            throw new Error('Balance query returned no row');
        }

        return row;
    }
}
