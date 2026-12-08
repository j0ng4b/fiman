import type { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { Transfer } from '../../src/transfers/transfers.schema.ts';
import type { User } from '../../src/users/users.schema.ts';
import {
    AccountInactiveError,
    AccountNotFoundError,
} from '../../src/accounts/accounts.exceptions.ts';
import { accountsTable } from '../../src/accounts/accounts.schema.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';
import { tomorrow } from '../../src/common/dates.ts';
import {
    TransferBeforeAccountStartError,
    TransferDateInFutureError,
    TransferInsufficientBalanceError,
    TransferNotFoundError,
    TransferSameAccountsError,
} from '../../src/transfers/transfers.exceptions.ts';
import { transfersTable } from '../../src/transfers/transfers.schema.ts';
import { TransfersService } from '../../src/transfers/transfers.service.ts';

import { createTestDatabase, resetDatabase } from './helpers/database.ts';
import {
    createAccount,
    createTransfer,
    createUser,
} from './helpers/factories.ts';

async function findTransfer(db: Database, id: number): Promise<Transfer> {
    const [transfer] = await db
        .select()
        .from(transfersTable)
        .where(eq(transfersTable.id, id));

    return transfer;
}

describe('TransfersService', () => {
    let db: Database;
    let pool: Pool;
    let service: TransfersService;

    let user: User;
    let fromAccount: Account;
    let toAccount: Account;

    beforeAll(() => {
        ({ db, pool } = createTestDatabase(inject('databaseUrl')));

        service = new TransfersService(db, new BalanceService(db));
    });

    beforeEach(async () => {
        user = await createUser(db);
        fromAccount = await createAccount(db, user.id, 'From account', 500_00);
        toAccount = await createAccount(db, user.id);
    });

    afterEach(async () => {
        await resetDatabase(db);
    });

    afterAll(async () => {
        await pool.end();
    });

    describe('findById', () => {
        let transfer: Transfer;

        beforeEach(async () => {
            transfer = await createTransfer(
                db,
                user.id,
                fromAccount.id,
                toAccount.id,
            );
        });

        it('returns the requested transfer', async () => {
            await expect(
                service.findById(user.id, transfer.id),
            ).resolves.toEqual(transfer);
        });

        it('throws TransferNotFoundError when the transfer does not exist', async () => {
            await expect(service.findById(user.id, -1)).rejects.toThrow(
                TransferNotFoundError,
            );
        });

        it('throws TransferNotFoundError when the user does not own the transfer', async () => {
            const other = await createUser(db);

            await expect(
                service.findById(other.id, transfer.id),
            ).rejects.toThrow(TransferNotFoundError);
        });
    });

    describe('findAll', () => {
        let transfers: Transfer[];

        beforeEach(async () => {
            const otherToAccount = await createAccount(db, user.id);

            transfers = [
                // last transfer (by Date)
                await createTransfer(
                    db,
                    user.id,
                    fromAccount.id,
                    toAccount.id,
                    50_00,
                    '2026-11-20',
                ),

                // first (by ID) middle transfer (by Date)
                await createTransfer(
                    db,
                    user.id,
                    fromAccount.id,
                    toAccount.id,
                    300_00,
                    '2026-11-11',
                ),

                // first transfer (by Date)
                await createTransfer(
                    db,
                    user.id,
                    fromAccount.id,
                    otherToAccount.id,
                    150_00,
                    '2026-11-04',
                ),

                // second (by ID) middle transfer (by Date)
                await createTransfer(
                    db,
                    user.id,
                    fromAccount.id,
                    toAccount.id,
                    100_00,
                    '2026-11-11',
                ),
            ];
        });

        it('returns all transfers of the user', async () => {
            const result = await service.findAll(user.id, {
                limit: 10,
                offset: 0,
            });

            expect(result).toEqual({
                items: expect.arrayContaining(transfers),
                total: 4,
                limit: 10,
                offset: 0,
            });
            expect(result.items).toHaveLength(4);
        });

        it('returns an empty list when the user has no transfers', async () => {
            const other = await createUser(db);

            await expect(
                service.findAll(other.id, {
                    limit: 10,
                    offset: 0,
                }),
            ).resolves.toEqual({
                items: [],
                total: 0,
                limit: 10,
                offset: 0,
            });
        });

        it('returns only the transfers belonging to the user', async () => {
            const otherUser = await createUser(db);
            const otherFromAccount = await createAccount(db, otherUser.id);
            const otherToAccount = await createAccount(db, otherUser.id);
            const otherTransfer = await createTransfer(
                db,
                otherUser.id,
                otherFromAccount.id,
                otherToAccount.id,
            );

            await expect(
                service.findAll(otherUser.id, {
                    limit: 5,
                    offset: 0,
                }),
            ).resolves.toEqual({
                total: 1,
                items: [otherTransfer],
                limit: 5,
                offset: 0,
            });
        });

        it('orders transfers by date and then by ID', async () => {
            await expect(
                service.findAll(user.id, {
                    limit: 5,
                    offset: 0,
                }),
            ).resolves.toEqual({
                items: [transfers[2], transfers[1], transfers[3], transfers[0]],
                total: 4,
                limit: 5,
                offset: 0,
            });
        });

        describe('filters', () => {
            it('respects the from date filter', async () => {
                await expect(
                    service.findAll(user.id, {
                        from: '2026-11-11',
                        limit: 5,
                        offset: 0,
                    }),
                ).resolves.toEqual({
                    items: [transfers[1], transfers[3], transfers[0]],
                    total: 3,
                    limit: 5,
                    offset: 0,
                });
            });

            it('respects the to date filter', async () => {
                await expect(
                    service.findAll(user.id, {
                        to: '2026-11-11',
                        limit: 5,
                        offset: 0,
                    }),
                ).resolves.toEqual({
                    items: [transfers[2], transfers[1], transfers[3]],
                    total: 3,
                    limit: 5,
                    offset: 0,
                });
            });

            it('respects the fromAccountId filter', async () => {
                const otherFromAccount = await createAccount(db, user.id);
                const otherTransfer = await createTransfer(
                    db,
                    user.id,
                    otherFromAccount.id,
                    toAccount.id,
                );

                await expect(
                    service.findAll(user.id, {
                        fromAccountId: otherFromAccount.id,
                        limit: 10,
                        offset: 0,
                    }),
                ).resolves.toEqual({
                    items: [otherTransfer],
                    total: 1,
                    limit: 10,
                    offset: 0,
                });
            });

            it('respects the toAccountId filter', async () => {
                const otherToAccount = await createAccount(db, user.id);
                const otherTransfer = await createTransfer(
                    db,
                    user.id,
                    fromAccount.id,
                    otherToAccount.id,
                );

                await expect(
                    service.findAll(user.id, {
                        toAccountId: otherToAccount.id,
                        limit: 10,
                        offset: 0,
                    }),
                ).resolves.toEqual({
                    items: [otherTransfer],
                    total: 1,
                    limit: 10,
                    offset: 0,
                });
            });

            it('combines filters cumulatively', async () => {
                await expect(
                    service.findAll(user.id, {
                        from: '2026-11-11',
                        to: '2026-11-11',
                        limit: 5,
                        offset: 0,
                    }),
                ).resolves.toEqual({
                    items: [transfers[1], transfers[3]],
                    total: 2,
                    limit: 5,
                    offset: 0,
                });
            });
        });

        describe('page', () => {
            it('returns a page of transfers', async () => {
                await expect(
                    service.findAll(user.id, {
                        limit: 2,
                        offset: 1,
                    }),
                ).resolves.toEqual({
                    items: [transfers[1], transfers[3]],
                    total: 4,
                    limit: 2,
                    offset: 1,
                });
            });

            it('returns an empty page when offset exceeds the total', async () => {
                await expect(
                    service.findAll(user.id, {
                        limit: 10,
                        offset: 4,
                    }),
                ).resolves.toEqual({
                    items: [],
                    total: 4,
                    limit: 10,
                    offset: 4,
                });
            });
        });
    });

    describe('create', () => {
        it('creates a new transfer', async () => {
            const created = await service.create(user.id, {
                date: '2026-12-08',
                amount: 100_00,
                fromAccountId: fromAccount.id,
                toAccountId: toAccount.id,
                description: 'Test transfer',
            });

            expect(created).toMatchObject({
                userId: user.id,

                date: '2026-12-08',
                amount: 100_00,
                fromAccountId: fromAccount.id,
                toAccountId: toAccount.id,
                description: 'Test transfer',
            });

            await expect(findTransfer(db, created.id)).resolves.toEqual(
                created,
            );
        });

        it.for(['source', 'destination'] as const)(
            'rejects a transfer when the %s account does not exist',
            async (type) => {
                await expect(
                    service.create(user.id, {
                        date: '2024-11-26',
                        amount: 10_00,
                        fromAccountId: type === 'source' ? -1 : fromAccount.id,
                        toAccountId: type === 'destination' ? -1 : toAccount.id,
                    }),
                ).rejects.toThrow(AccountNotFoundError);
            },
        );

        it.for(['source', 'destination'] as const)(
            'rejects a transfer when the %s account does not belong to user',
            async (type) => {
                const otherUser = await createUser(db);
                const otherAccount = await createAccount(db, otherUser.id);

                await expect(
                    service.create(user.id, {
                        date: '2024-11-26',
                        amount: 10_00,

                        fromAccountId:
                            type === 'source'
                                ? otherAccount.id
                                : fromAccount.id,

                        toAccountId:
                            type === 'destination'
                                ? otherAccount.id
                                : toAccount.id,
                    }),
                ).rejects.toThrow(AccountNotFoundError);
            },
        );

        it.for(['source', 'destination'] as const)(
            'rejects a transfer when the %s account is inactive',
            async (type) => {
                await db
                    .update(accountsTable)
                    .set({ active: false })
                    .where(
                        eq(
                            accountsTable.id,
                            type === 'source' ? fromAccount.id : toAccount.id,
                        ),
                    );

                await expect(
                    service.create(user.id, {
                        date: '2024-11-26',
                        amount: 10_00,
                        fromAccountId: fromAccount.id,
                        toAccountId: toAccount.id,
                    }),
                ).rejects.toThrow(
                    new AccountInactiveError(
                        type === 'source' ? fromAccount.id : toAccount.id,
                    ),
                );
            },
        );

        it.for(['source', 'destination'] as const)(
            'rejects a transfer dated before the %s account start date',
            async (type) => {
                const early = await createAccount(
                    db,
                    user.id,
                    'Early account',
                    100_00,
                    '2026-11-10',
                );

                await expect(
                    service.create(user.id, {
                        date: '2026-11-05',
                        amount: 10_00,
                        fromAccountId:
                            type === 'source' ? early.id : fromAccount.id,
                        toAccountId:
                            type === 'destination' ? early.id : toAccount.id,
                    }),
                ).rejects.toThrow(TransferBeforeAccountStartError);
            },
        );

        it('accepts a transfer dated on the start date of both accounts', async () => {
            const from = await createAccount(
                db,
                user.id,
                'From account',
                100_00,
                '2026-11-10',
            );

            const to = await createAccount(
                db,
                user.id,
                'To account',
                100_00,
                '2026-11-10',
            );

            await expect(
                service.create(user.id, {
                    date: '2026-11-10',
                    amount: 10_00,
                    fromAccountId: from.id,
                    toAccountId: to.id,
                }),
            ).resolves.toMatchObject({ date: '2026-11-10' });
        });

        it('rejects a transfer when the source account does not have enough balance', async () => {
            await expect(
                service.create(user.id, {
                    date: '2026-11-26',
                    amount: 10000_00,
                    fromAccountId: fromAccount.id,
                    toAccountId: toAccount.id,
                }),
            ).rejects.toThrow(TransferInsufficientBalanceError);
        });

        it('rejects a transfers when the source and destination accounts are equal', async () => {
            await expect(
                service.create(user.id, {
                    date: '2026-12-08',
                    amount: 10_0,
                    fromAccountId: fromAccount.id,
                    toAccountId: fromAccount.id,
                }),
            ).rejects.toThrow(TransferSameAccountsError);
        });

        it('rejects a transfers with date being after today', async () => {
            await expect(
                service.create(user.id, {
                    date: tomorrow(),
                    amount: 10_0,
                    fromAccountId: fromAccount.id,
                    toAccountId: toAccount.id,
                }),
            ).rejects.toThrow(TransferDateInFutureError);
        });

        it('does not let concurrent transfers overdraw the account', async () => {
            const results = await Promise.allSettled([
                service.create(user.id, {
                    date: '2026-11-10',
                    amount: 500_00,
                    fromAccountId: fromAccount.id,
                    toAccountId: toAccount.id,
                }),

                service.create(user.id, {
                    date: '2026-11-10',
                    amount: 500_00,
                    fromAccountId: fromAccount.id,
                    toAccountId: toAccount.id,
                }),
            ]);

            expect(results.map((r) => r.status).sort()).toEqual([
                'fulfilled',
                'rejected',
            ]);
        });
    });

    describe('update', () => {
        let transfer: Transfer;

        beforeEach(async () => {
            transfer = await createTransfer(
                db,
                user.id,
                fromAccount.id,
                toAccount.id,
            );
        });

        it('updates the transfer allowed fields', async () => {
            const updated = await service.update(user.id, transfer.id, {
                description: 'New description',
            });

            expect(updated).toEqual({
                ...transfer,
                description: 'New description',
            });

            await expect(findTransfer(db, updated.id)).resolves.toEqual(
                updated,
            );
        });

        it('rejects update when the transfer does not exist', async () => {
            await expect(
                service.update(user.id, -1, {
                    description: 'New description',
                }),
            ).rejects.toThrow(TransferNotFoundError);
        });

        it('rejects update when the transfer does not belong to the user', async () => {
            const other = await createUser(db);

            await expect(
                service.update(other.id, transfer.id, {
                    description: 'New description',
                }),
            ).rejects.toThrow(TransferNotFoundError);

            await expect(findTransfer(db, transfer.id)).resolves.toEqual(
                transfer,
            );
        });
    });
});
