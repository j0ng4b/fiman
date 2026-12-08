import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, isNull, lte, or, sql } from 'drizzle-orm';

import type { Account } from '../accounts/accounts.schema.ts';
import type { Database, DbExecutor } from '../database/database.types.ts';
import { today } from '../common/dates.ts';
import { total } from '../common/sql.ts';
import { DATABASE } from '../database/database.constants.ts';
import { transactionsTable } from '../transactions/transactions.schema.ts';
import { transfersTable } from '../transfers/transfers.schema.ts';

type AccountRef = Pick<Account, 'id' | 'initialBalance'>;

@Injectable()
export class BalanceService {
    constructor(@Inject(DATABASE) private readonly db: Database) {}

    /**
     * Returns the current account balance (RN-033).
     *
     * @param account - ID of the account to calculate the current balance.
     * @param executor - Database or transaction executor.
     *
     * @returns The account current balance.
     */
    async getCurrent(
        account: AccountRef,
        executor: DbExecutor = this.db,
    ): Promise<number> {
        // TODO: unificar com o movementsOf

        const [transfers] = await executor
            .select({
                received: total(sql`CASE
                    WHEN ${transfersTable.toAccountId} = ${account.id} THEN ${transfersTable.amount}
                END`),

                sent: total(sql`CASE
                    WHEN ${transfersTable.fromAccountId} = ${account.id} THEN ${transfersTable.amount}
                END`),
            })
            .from(transfersTable)
            .where(
                or(
                    eq(transfersTable.fromAccountId, account.id),
                    eq(transfersTable.toAccountId, account.id),
                ),
            );

        const [transactions] = await executor
            .select({
                incomes: total(sql`CASE
                    WHEN ${transactionsTable.type} = 'I' THEN ${transactionsTable.paidAmount}
                END`),

                expenses: total(sql`CASE
                    WHEN ${transactionsTable.type} = 'E' THEN ${transactionsTable.paidAmount}
                END`),
            })
            .from(transactionsTable)
            .where(
                and(
                    eq(transactionsTable.status, 'C'),
                    eq(transactionsTable.accountId, account.id),
                    lte(transactionsTable.transactionDate, today()),
                    or(
                        isNull(transactionsTable.reversalDate),
                        gt(transactionsTable.reversalDate, today()),
                    ),
                ),
            );

        return (
            account.initialBalance +
            transactions.incomes -
            transactions.expenses +
            transfers.received -
            transfers.sent
        );
    }
}
