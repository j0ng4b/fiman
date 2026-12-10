import { Inject, Injectable } from '@nestjs/common';
import { and, count, eq, gte, lte } from 'drizzle-orm';

import type { Account } from '../accounts/accounts.schema.ts';
import type { Page } from '../common/page.ts';
import type {
    Database,
    DbExecutor,
    DbTransaction,
} from '../database/database.types.ts';
import {
    AccountInactiveError,
    AccountNotFoundError,
} from '../accounts/accounts.exceptions.ts';
import { accountsTable } from '../accounts/accounts.schema.ts';
import { BalanceService } from '../balance/balance.service.ts';
import { today } from '../common/dates.ts';
import { DATABASE } from '../database/database.constants.ts';

import type {
    CreateTransferDto,
    ListTransfersQuery,
    UpdateTransferDto,
} from './transfers.dto.ts';
import type { Transfer } from './transfers.schema.ts';
import {
    TransferBeforeAccountStartError,
    TransferDateInFutureError,
    TransferInsufficientBalanceError,
    TransferNotFoundError,
    TransferSameAccountsError,
} from './transfers.exceptions.ts';
import { transfersTable } from './transfers.schema.ts';

@Injectable()
export class TransfersService {
    constructor(
        @Inject(DATABASE) private readonly db: Database,
        private readonly balanceService: BalanceService,
    ) {}

    /**
     * Retrieves a transfer belonging to the specified user.
     *
     * @param userId - ID of the transfer owner.
     * @param transferId - ID of the transfer to retrieve.
     *
     * @returns The requested transfer.
     *
     * @throws {TransferNotFoundError} - If the transfer does not exist or does
     *   not belong to the user.
     */
    async findById(userId: number, transferId: number): Promise<Transfer> {
        const [transfer] = await this.db
            .select()
            .from(transfersTable)
            .where(
                and(
                    eq(transfersTable.userId, userId),
                    eq(transfersTable.id, transferId),
                ),
            );

        if (!transfer) {
            throw new TransferNotFoundError(transferId);
        }

        return transfer;
    }

    /**
     * Retrieves a page of transfers of a user.
     *
     * @param userId - ID of the transfers owner.
     * @param query - Filters and pagination.
     *
     * @returns The requested page, ordered by the date then by ID.
     */
    async findAll(
        userId: number,
        query: ListTransfersQuery,
    ): Promise<Page<Transfer>> {
        const where = and(
            eq(transfersTable.userId, userId),
            query.from !== undefined
                ? gte(transfersTable.date, query.from)
                : undefined,
            query.to !== undefined
                ? lte(transfersTable.date, query.to)
                : undefined,
            query.fromAccountId !== undefined
                ? eq(transfersTable.fromAccountId, query.fromAccountId)
                : undefined,
            query.toAccountId !== undefined
                ? eq(transfersTable.toAccountId, query.toAccountId)
                : undefined,
        );

        const [items, [counted]] = await Promise.all([
            this.db
                .select()
                .from(transfersTable)
                .where(where)
                .limit(query.limit)
                .offset(query.offset)
                .orderBy(transfersTable.date, transfersTable.id),

            this.db
                .select({ total: count() })
                .from(transfersTable)
                .where(where),
        ]);

        return {
            items,
            total: counted.total,
            limit: query.limit,
            offset: query.offset,
        } as Page<Transfer>;
    }

    /**
     * Creates a new transfer.
     *
     * @param userId - ID of the user who will own the transfer.
     * @param data - Data used to create the transfer.
     *
     * @returns The newly created transfer.
     *
     * @throws {TransferSameAccountsError} - If the source and destination
     *   account are equal.
     * @throws {TransferDateInFutureError} - If the transfers date is in the
     *   future.
     * @throws {TransferBeforeAccountStartError} - If the transfer date is
     *   before the source or destination account start date.
     * @throws {TransferInsufficientBalanceError} - If the source account does
     *   not have enough balance.
     * @throws {AccountNotFoundError} - If the source or destination account
     *   does not exist or not belongs to the user.
     * @throws {AccountInactiveError} - If the source or destination account is
     *   inactive.
     */
    async create(userId: number, data: CreateTransferDto): Promise<Transfer> {
        // RN-065
        if (data.fromAccountId == data.toAccountId) {
            throw new TransferSameAccountsError(data.fromAccountId);
        }

        // RN-042
        if (data.date > today()) {
            throw new TransferDateInFutureError(data.date);
        }

        return await this.db.transaction(async (tx: DbTransaction) => {
            const from = await this.getAccount(
                tx,
                userId,
                data.fromAccountId,
                true,
            );
            const to = await this.getAccount(tx, userId, data.toAccountId);

            // RN-054
            for (const account of [from, to]) {
                if (data.date < account.startDate) {
                    throw new TransferBeforeAccountStartError(
                        data.date,
                        account.id,
                        account.startDate,
                    );
                }
            }

            // RN-032
            const balance = await this.balanceService.getCurrent(from, tx);

            if (balance < data.amount) {
                throw new TransferInsufficientBalanceError(
                    from.id,
                    data.amount,
                    balance,
                );
            }

            const [created] = await tx
                .insert(transfersTable)
                .values({ ...data, userId })
                .returning();

            if (!created) {
                throw new Error('Insert did not return a row');
            }

            return created;
        });
    }

    /**
     * Updates a transfer.
     *
     * @param userId - ID of the transfer owner.
     * @param transferId - ID of the transfer to update.
     * @param data - Fields to update.
     *
     * @returns The updated transfer.
     *
     * @throws {TransferNotFoundError} - If the transfer does not exist or does
     *   not belong to the user.
     */
    async update(
        userId: number,
        transferId: number,
        data: UpdateTransferDto,
    ): Promise<Transfer> {
        const [updated] = await this.db
            .update(transfersTable)
            .set(data)
            .where(
                and(
                    eq(transfersTable.userId, userId),
                    eq(transfersTable.id, transferId),
                ),
            )
            .returning();

        if (!updated) {
            throw new TransferNotFoundError(transferId);
        }

        return updated;
    }

    /**
     * Resolves an account by its ID.
     *
     * @param userId - ID of the transfer owner.
     * @param accountId - ID of the account to resolve.
     * @param executor - Database or transaction executor.
     * @param lock - Whether should lock the account.
     *
     * @returns The requested account.
     *
     * @throws {AccountNotFoundError} - If the account does not exist or not
     *   belongs to the user.
     * @throws {AccountInactiveError} - If the account is inactive.
     */
    private async getAccount(
        executor: DbExecutor,
        userId: number,
        accountId: number,
        lock: boolean = false,
    ): Promise<Account> {
        const query = executor
            .select()
            .from(accountsTable)
            .where(
                and(
                    eq(accountsTable.userId, userId),
                    eq(accountsTable.id, accountId),
                ),
            );

        const [account] = await (lock ? query.for('update') : query);

        if (!account) {
            throw new AccountNotFoundError(accountId);
        }

        // RN-048
        if (!account.active) {
            throw new AccountInactiveError(accountId);
        }

        return account;
    }
}
