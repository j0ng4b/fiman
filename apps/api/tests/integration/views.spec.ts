import type { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Category } from '../../src/categories/categories.schema.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { User } from '../../src/users/users.schema.ts';
import { AccountNotFoundError } from '../../src/accounts/accounts.exceptions.ts';
import { today, tomorrow, yesterday } from '../../src/common/dates.ts';
import { transactionsTable } from '../../src/transactions/transactions.schema.ts';
import { ViewsService } from '../../src/views/views.service.ts';

import { createTestDatabase, resetDatabase } from './helpers/database.ts';
import {
    createAccount,
    createCategory,
    createPlannedTransaction,
    createRealizedTransaction,
    createTransfer,
    createUser,
} from './helpers/factories.ts';

describe('ViewsService', () => {
    let db: Database;
    let pool: Pool;
    let service: ViewsService;

    beforeAll(() => {
        ({ db, pool } = createTestDatabase(inject('databaseUrl')));
        service = new ViewsService(db);
    });

    afterAll(async () => {
        await pool.end();
    });

    afterEach(async () => {
        await resetDatabase(db);
    });

    describe('daily', () => {
        let user: User;
        let account: Account;

        beforeEach(async () => {
            user = await createUser(db);
            account = await createAccount(db, user.id, 'Test account', 1000_00);
        });

        describe('authorization', () => {
            it('rejects when the account does not exist', async () => {
                await expect(
                    service.daily(user.id, -1, {
                        from: today(),
                        to: tomorrow(),
                    }),
                ).rejects.toThrow(AccountNotFoundError);
            });

            it('rejects when the account belongs to another user', async () => {
                const otherUser = await createUser(db);

                await expect(
                    service.daily(otherUser.id, account.id, {
                        from: yesterday(),
                        to: today(),
                    }),
                ).rejects.toThrow(AccountNotFoundError);
            });
        });

        describe('opening balance', () => {
            const period = { from: '2026-11-10', to: '2026-11-30' };

            let incomeCategory: Category;
            let expenseCategory: Category;

            beforeEach(async () => {
                incomeCategory = await createCategory(db, user.id, 'I');
                expenseCategory = await createCategory(db, user.id, 'E');
            });

            it('returns the initial balance when there are no movements', async () => {
                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: {
                        confirmed: 1000_00,
                        projected: 1000_00,
                    },
                    days: [],
                });
            });

            it('includes previous realized movements', async () => {
                await createRealizedTransaction(
                    db,
                    user.id,
                    account.id,
                    incomeCategory.id,
                    'I',
                    210_00,
                    200_00,
                    '2026-10-01',
                    '2026-10-01',
                );

                await createRealizedTransaction(
                    db,
                    user.id,
                    account.id,
                    expenseCategory.id,
                    'E',
                    30_00,
                    30_00,
                    '2026-10-15',
                    '2026-10-15',
                );

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: {
                        confirmed: 1170_00,
                        projected: 1170_00,
                    },
                });
            });

            it('includes previous planned movements only in the projected balance', async () => {
                await createPlannedTransaction(
                    db,
                    user.id,
                    account.id,
                    incomeCategory.id,
                    'I',
                    50_00,
                    '2026-10-20',
                );

                await createPlannedTransaction(
                    db,
                    user.id,
                    account.id,
                    expenseCategory.id,
                    'E',
                    20_00,
                    '2026-11-05',
                );

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: {
                        confirmed: 1000_00,
                        projected: 1030_00,
                    },
                });
            });

            it('includes previous transfers', async () => {
                const otherAccount = await createAccount(
                    db,
                    user.id,
                    'Other account',
                    0,
                );

                // received
                await createTransfer(
                    db,
                    user.id,
                    otherAccount.id,
                    account.id,
                    100_00,
                    '2026-10-10',
                );

                // sent
                await createTransfer(
                    db,
                    user.id,
                    account.id,
                    otherAccount.id,
                    25_00,
                    '2026-10-12',
                );

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: {
                        confirmed: 1075_00,
                        projected: 1075_00,
                    },
                });
            });

            it('accounts for previous reversals', async () => {
                const reversed = await createRealizedTransaction(
                    db,
                    user.id,
                    account.id,
                    expenseCategory.id,
                    'E',
                    40_00,
                    40_00,
                    '2026-10-01',
                    '2026-10-01',
                );

                await createRealizedTransaction(
                    db,
                    user.id,
                    account.id,
                    incomeCategory.id,
                    'I',
                    7_00,
                    7_00,
                    '2026-10-02',
                    '2026-10-02',
                );

                await db
                    .update(transactionsTable)
                    .set({ reversalDate: '2026-10-05' })
                    .where(eq(transactionsTable.id, reversed.id));

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: {
                        confirmed: 1007_00,
                        projected: 1007_00,
                    },
                });
            });
        });

        describe('daily movements', () => {
            it('isolates transactions and transfers by account', async () => {});

            it('uses the correct date and amount for each transaction status', async () => {});

            it('aggregates different movements of the same date', async () => {});

            it('accounts for reversals on their reversal date', async () => {});

            it('keeps overdue planned transactions on their due date', async () => {});

            it('ignores canceled transactions', async () => {});

            it('aggregates received and sent transfers in their own columns', async () => {});
        });

        describe('balances', () => {
            it('calculates the daily results and the cumulative balance', async () => {});

            it('includes transfers in the balance but not in the result', async () => {});
        });

        describe('period', () => {
            it('includes movements on the period boundaries', async () => {});

            it('ignores movements after the period', async () => {});

            it('returns only the days with movements', async () => {});

            it('returns the days in chronological order', async () => {});

            it('returns no days when there are no movements in the period', async () => {});
        });
    });
});
