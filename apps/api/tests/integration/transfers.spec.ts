import type { Pool } from 'pg';
import { inject } from 'vitest';

import type { Database } from '../../src/database/database.types.ts';
import { Account } from '../../src/accounts/accounts.schema.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';
import { TransferNotFoundError } from '../../src/transfers/transfers.exceptions.ts';
import { Transfer } from '../../src/transfers/transfers.schema.ts';
import { TransfersService } from '../../src/transfers/transfers.service.ts';
import { User } from '../../src/users/users.schema.ts';

import { createTestDatabase, resetDatabase } from './helpers/database.ts';
import {
    createAccount,
    createTransfer,
    createUser,
} from './helpers/factories.ts';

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
        fromAccount = await createAccount(db, user.id);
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
});
