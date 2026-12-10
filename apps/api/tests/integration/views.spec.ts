import type { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Category } from '../../src/categories/categories.schema.ts';
import type { EntryType } from '../../src/common/dto.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { User } from '../../src/users/users.schema.ts';
import { AccountNotFoundError } from '../../src/accounts/accounts.exceptions.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';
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
        service = new ViewsService(db, new BalanceService(db));
    });

    afterAll(async () => {
        await pool.end();
    });

    afterEach(async () => {
        await resetDatabase(db);
    });

    describe('daily', () => {
        const period = { from: '2026-11-10', to: '2026-11-30' };

        let user: User;
        let account: Account;
        let incomeCategory: Category;
        let expenseCategory: Category;

        beforeEach(async () => {
            user = await createUser(db);
            account = await createAccount(db, user.id, 'Test account', 1000_00);
            incomeCategory = await createCategory(db, user.id, 'I');
            expenseCategory = await createCategory(db, user.id, 'E');
        });

        function realized(
            type: EntryType,
            paidAmount: number,
            date: string,
            amount = paidAmount,
            accountId = account.id,
        ) {
            const category = type === 'I' ? incomeCategory : expenseCategory;

            return createRealizedTransaction(
                db,
                user.id,
                accountId,
                category.id,
                type,
                amount,
                paidAmount,
                date,
                date,
            );
        }

        function planned(
            type: EntryType,
            amount: number,
            dueDate: string,
            accountId = account.id,
        ) {
            const category = type === 'I' ? incomeCategory : expenseCategory;

            return createPlannedTransaction(
                db,
                user.id,
                accountId,
                category.id,
                type,
                amount,
                dueDate,
            );
        }

        async function reverse(id: number, reversalDate: string) {
            await db
                .update(transactionsTable)
                .set({ reversalDate })
                .where(eq(transactionsTable.id, id));
        }

        async function cancel(id: number) {
            await db
                .update(transactionsTable)
                .set({ status: 'X' })
                .where(eq(transactionsTable.id, id));
        }

        function transfer(
            fromAccountId: number,
            toAccountId: number,
            amount: number,
            date: string,
        ) {
            return createTransfer(
                db,
                user.id,
                fromAccountId,
                toAccountId,
                amount,
                date,
            );
        }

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
            it('returns the initial balance when there are no movements', async () => {
                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [],
                    opening: {
                        confirmed: 1000_00,
                        projected: 1000_00,
                    },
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
            it('isolates transactions and transfers by account', async () => {
                const otherAccount = await createAccount(
                    db,
                    user.id,
                    'Other',
                    0,
                );

                const thirdAccount = await createAccount(
                    db,
                    user.id,
                    'Third',
                    0,
                );

                // The only movement that belongs to the account
                await realized('I', 10_00, '2026-11-12');

                // Movements of another account
                await realized(
                    'I',
                    500_00,
                    '2026-11-12',
                    500_00,
                    otherAccount.id,
                );

                await realized(
                    'I',
                    900_00,
                    '2026-10-01',
                    900_00,
                    otherAccount.id,
                );

                await planned('E', 60_00, '2026-11-12', otherAccount.id);

                // Transfers between other accounts, before and inside the period
                await transfer(
                    otherAccount.id,
                    thirdAccount.id,
                    70_00,
                    '2026-11-12',
                );

                await transfer(
                    thirdAccount.id,
                    otherAccount.id,
                    80_00,
                    '2026-10-02',
                );

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: {
                        confirmed: 1000_00,
                        projected: 1000_00,
                    },

                    periods: [
                        {
                            period: '2026-11-12',
                            confirmed: { income: 10_00, expense: 0 },
                            planned: { income: 0, expense: 0 },
                            transfers: { received: 0, sent: 0 },
                        },
                    ],
                });
            });

            it('uses the correct date and amount for each transaction status', async () => {
                // Realized: the realized date and the paid amount (not 210_00 nor 11-11)
                await createRealizedTransaction(
                    db,
                    user.id,
                    account.id,
                    incomeCategory.id,
                    'I',
                    210_00,
                    200_00,
                    '2026-11-12',
                    '2026-11-11',
                );

                // Planned: the due date and the planned amount
                await planned('E', 50_00, '2026-11-14');

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [
                        {
                            period: '2026-11-12',
                            confirmed: { income: 200_00, expense: 0 },
                            planned: { income: 0, expense: 0 },
                        },

                        {
                            period: '2026-11-14',
                            confirmed: { income: 0, expense: 0 },
                            planned: { income: 0, expense: 50_00 },
                        },
                    ],
                });
            });

            it('aggregates different movements of the same date', async () => {
                await realized('I', 300_00, '2026-11-12');
                await realized('I', 1_00, '2026-11-12');
                await realized('E', 40_00, '2026-11-12');
                await planned('I', 5_00, '2026-11-12');
                await planned('E', 2_00, '2026-11-12');

                const view = await service.daily(user.id, account.id, period);

                expect(view.periods).toHaveLength(1);
                expect(view.periods[0]).toMatchObject({
                    period: '2026-11-12',
                    confirmed: { income: 301_00, expense: 40_00 },
                    planned: { income: 5_00, expense: 2_00 },
                });
            });

            it('accounts for reversals on their reversal date', async () => {
                const expense = await realized('E', 40_00, '2026-11-12');
                await realized('I', 7_00, '2026-11-12');
                await reverse(expense.id, '2026-11-15');

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [
                        {
                            period: '2026-11-12',
                            confirmed: { income: 7_00, expense: 40_00 },
                            balance: { confirmed: 967_00, projected: 967_00 },
                        },

                        {
                            period: '2026-11-15',
                            confirmed: { income: 0, expense: -40_00 },
                            result: { confirmed: 40_00, projected: 40_00 },
                            balance: { confirmed: 1007_00, projected: 1007_00 },
                        },
                    ],
                });
            });

            it('keeps overdue planned transactions on their due date', async () => {
                await planned('E', 20_00, '2026-11-12');

                // The period reaches beyond today, so a transaction that moved
                // to today would show up as a second day.
                const view = await service.daily(user.id, account.id, {
                    from: period.from,
                    to: tomorrow(),
                });

                expect(view.periods).toHaveLength(1);
                expect(view.periods[0]).toMatchObject({
                    period: '2026-11-12',
                    planned: { income: 0, expense: 20_00 },
                });
            });

            it('ignores canceled transactions', async () => {
                const inPeriod = await planned('E', 20_00, '2026-11-12');
                const beforePeriod = await planned('I', 30_00, '2026-10-12');

                await cancel(inPeriod.id);
                await cancel(beforePeriod.id);

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [],
                    opening: {
                        confirmed: 1000_00,
                        projected: 1000_00,
                    },
                });
            });

            it('aggregates received and sent transfers in their own columns', async () => {
                const otherAccount = await createAccount(
                    db,
                    user.id,
                    'Other',
                    0,
                );

                await transfer(
                    otherAccount.id,
                    account.id,
                    100_00,
                    '2026-11-12',
                );

                await transfer(
                    account.id,
                    otherAccount.id,
                    25_00,
                    '2026-11-12',
                );

                await transfer(account.id, otherAccount.id, 5_00, '2026-11-13');

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [
                        {
                            period: '2026-11-12',
                            confirmed: { income: 0, expense: 0 },
                            transfers: { received: 100_00, sent: 25_00 },
                        },

                        {
                            period: '2026-11-13',
                            transfers: { received: 0, sent: 5_00 },
                        },
                    ],
                });
            });
        });

        describe('balances', () => {
            it('calculates the daily results and the cumulative balance', async () => {
                // Opening: confirmed 1000_00 + 500_00, projected also - 100_00
                await realized('I', 500_00, '2026-10-05');
                await planned('E', 100_00, '2026-10-20');

                // Created out of chronological order on purpose
                await realized('I', 7_00, '2026-11-20');
                await planned('I', 10_00, '2026-11-12');
                await realized('E', 50_00, '2026-11-12');
                await planned('E', 80_00, '2026-11-10');
                await realized('I', 300_00, '2026-11-10');

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    opening: { confirmed: 1500_00, projected: 1400_00 },
                    periods: [
                        {
                            period: '2026-11-10',
                            result: { confirmed: 300_00, projected: 220_00 },
                            balance: { confirmed: 1800_00, projected: 1620_00 },
                        },

                        {
                            period: '2026-11-12',
                            result: { confirmed: -50_00, projected: -40_00 },
                            balance: { confirmed: 1750_00, projected: 1580_00 },
                        },

                        {
                            period: '2026-11-20',
                            result: { confirmed: 7_00, projected: 7_00 },
                            balance: { confirmed: 1757_00, projected: 1587_00 },
                        },
                    ],
                });
            });

            it('includes transfers in the balance but not in the result', async () => {
                const otherAccount = await createAccount(
                    db,
                    user.id,
                    'Other',
                    0,
                );

                await realized('I', 10_00, '2026-11-12');
                await transfer(
                    otherAccount.id,
                    account.id,
                    100_00,
                    '2026-11-12',
                );

                await transfer(
                    account.id,
                    otherAccount.id,
                    30_00,
                    '2026-11-12',
                );

                // A day with transfers only
                await transfer(
                    account.id,
                    otherAccount.id,
                    20_00,
                    '2026-11-15',
                );

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [
                        {
                            period: '2026-11-12',
                            result: { confirmed: 10_00, projected: 10_00 },
                            balance: { confirmed: 1080_00, projected: 1080_00 },
                        },

                        {
                            period: '2026-11-15',
                            result: { confirmed: 0, projected: 0 },
                            balance: { confirmed: 1060_00, projected: 1060_00 },
                        },
                    ],
                });
            });
        });

        describe('period', () => {
            it('includes movements on the period boundaries', async () => {
                await realized('I', 3_00, '2026-11-09'); // goes to the opening
                await realized('I', 1_00, '2026-11-10');
                await realized('I', 2_00, '2026-11-30');

                const view = await service.daily(user.id, account.id, period);

                expect(view.opening.confirmed).toBe(1003_00);
                expect(view.periods.map((day) => day.period)).toEqual([
                    '2026-11-10',
                    '2026-11-30',
                ]);
            });

            it('ignores movements after the period', async () => {
                const otherAccount = await createAccount(
                    db,
                    user.id,
                    'Other',
                    0,
                );

                await realized('I', 1_00, '2026-12-01');
                await planned('E', 2_00, '2026-12-05');
                await transfer(otherAccount.id, account.id, 3_00, '2026-12-10');

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toMatchObject({
                    periods: [],
                    opening: {
                        confirmed: 1000_00,
                        projected: 1000_00,
                    },
                });
            });

            it('returns only the days with movements', async () => {
                await realized('I', 1_00, '2026-11-11');
                await planned('E', 2_00, '2026-11-20');

                const view = await service.daily(user.id, account.id, period);

                expect(view.periods.map((day) => day.period)).toEqual([
                    '2026-11-11',
                    '2026-11-20',
                ]);
            });

            it('returns the days in chronological order', async () => {
                const otherAccount = await createAccount(
                    db,
                    user.id,
                    'Other',
                    0,
                );

                // Created out of chronological order on purpose
                await realized('I', 1_00, '2026-11-25');
                await transfer(otherAccount.id, account.id, 2_00, '2026-11-11');
                await planned('E', 3_00, '2026-11-18');
                await realized('E', 4_00, '2026-11-14');

                const view = await service.daily(user.id, account.id, period);

                expect(view.periods.map((day) => day.period)).toEqual([
                    '2026-11-11',
                    '2026-11-14',
                    '2026-11-18',
                    '2026-11-25',
                ]);
            });

            it('returns no days when there are no movements in the period', async () => {
                await realized('I', 200_00, '2026-10-01');

                await expect(
                    service.daily(user.id, account.id, period),
                ).resolves.toEqual({
                    accountId: account.id,
                    from: period.from,
                    to: period.to,

                    periods: [],
                    opening: {
                        confirmed: 1200_00,
                        projected: 1200_00,
                    },
                });
            });
        });
    });

    describe.todo('monthly', () => {});

    describe.todo('yearly', () => {});
});
