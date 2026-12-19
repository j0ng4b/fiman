import type { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Category } from '../../src/categories/categories.schema.ts';
import type { IsoDate } from '../../src/common/dates.ts';
import type { EntryType } from '../../src/common/dto.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { User } from '../../src/users/users.schema.ts';
import type { PeriodView } from '../../src/views/views.types.ts';
import { AccountNotFoundError } from '../../src/accounts/accounts.exceptions.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';
import { firstOfMonth, tomorrow } from '../../src/common/dates.ts';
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

type RealizedOptions = { amount?: number; due?: IsoDate; on?: Account };
type PlannedOptions = { month?: IsoDate; on?: Account };

type ViewCase = {
    name: 'daily' | 'monthly' | 'yearly';
    call: (userId: number, accountId: number) => Promise<PeriodView>;

    bounds: {
        from: IsoDate;
        to: IsoDate;
    };

    label: {
        first: string;
        second: string;
    };

    date: {
        before: IsoDate;
        first: IsoDate;
        second: IsoDate;
        after: IsoDate;
    };
};

const dailyPeriod: { from: IsoDate; to: IsoDate } = {
    from: '2026-11-10',
    to: '2026-11-30',
};

describe('ViewsService', () => {
    let db: Database;
    let pool: Pool;
    let service: ViewsService;

    let user: User;
    let account: Account;
    let other: Account;
    let incomeCategory: Category;
    let expenseCategory: Category;

    beforeAll(() => {
        ({ db, pool } = createTestDatabase(inject('databaseUrl')));
        service = new ViewsService(db, new BalanceService(db));
    });

    beforeEach(async () => {
        await resetDatabase(db);

        user = await createUser(db);
        account = await createAccount(db, user.id, undefined, 1000_00);
        other = await createAccount(db, user.id, undefined, 0);
        incomeCategory = await createCategory(db, user.id, 'I');
        expenseCategory = await createCategory(db, user.id, 'E');
    });

    afterAll(async () => {
        await pool.end();
    });

    function realized(
        type: EntryType,
        paidAmount: number,
        date: IsoDate,
        { amount = paidAmount, due = date, on = account }: RealizedOptions = {},
    ) {
        const category = type === 'I' ? incomeCategory : expenseCategory;

        return createRealizedTransaction(
            db,
            user.id,
            on.id,
            category.id,
            type,
            amount,
            paidAmount,
            date,
            due,
        );
    }

    function planned(
        type: EntryType,
        amount: number,
        due: IsoDate,
        { month = firstOfMonth(due), on = account }: PlannedOptions = {},
    ) {
        const category = type === 'I' ? incomeCategory : expenseCategory;

        return createPlannedTransaction(
            db,
            user.id,
            on.id,
            category.id,
            type,
            amount,
            due,
            undefined,
            month,
        );
    }

    async function reverse(id: number, reversalDate: IsoDate) {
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
        date: IsoDate,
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

    describe('daily', () => {
        it('includes the movements on the period boundaries', async () => {
            await realized('I', 3_00, '2026-11-09'); // goes to the opening

            await realized('I', 1_00, '2026-11-10');
            await realized('I', 2_00, '2026-11-30');

            const view = await service.daily(user.id, account.id, dailyPeriod);

            expect(view.opening.confirmed).toBe(1003_00);
            expect(view.periods.map((day) => day.period)).toEqual([
                '2026-11-10',
                '2026-11-30',
            ]);
        });

        it('places realized transactions on the realized date and planned ones on the due date', async () => {
            await realized('I', 200_00, '2026-11-12', { due: '2026-11-11' });
            await planned('E', 50_00, '2026-11-14');

            await expect(
                service.daily(user.id, account.id, dailyPeriod),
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

        it('keeps overdue planned transactions on their due date', async () => {
            await planned('E', 20_00, '2026-11-12');

            // The period reaches beyond today, so a transaction that moved
            // to today would show up as a second day.
            const view = await service.daily(user.id, account.id, {
                from: dailyPeriod.from,
                to: tomorrow(),
            });

            expect(view.periods).toHaveLength(1);
            expect(view.periods[0]).toMatchObject({
                period: '2026-11-12',
                planned: { income: 0, expense: 20_00 },
            });
        });
    });

    describe('monthly', () => {
        it('covers the whole months of the period, across a year turn', async () => {
            await realized('I', 8_00, '2027-02-01'); // after the period
            await realized('I', 4_00, '2027-01-31'); // last day of the last month
            await realized('I', 2_00, '2026-12-01'); // first day of the first month
            await realized('I', 1_00, '2026-11-30'); // goes to the opening

            await expect(
                service.monthly(user.id, account.id, {
                    from: '2026-12',
                    to: '2027-01',
                }),
            ).resolves.toMatchObject({
                from: '2026-12-01',
                to: '2027-01-01',
                opening: { confirmed: 1001_00, projected: 1001_00 },
                periods: [
                    {
                        period: '2026-12',
                        confirmed: { income: 2_00, expense: 0 },
                        balance: { confirmed: 1003_00, projected: 1003_00 },
                    },

                    {
                        period: '2027-01',
                        confirmed: { income: 4_00, expense: 0 },
                        balance: { confirmed: 1007_00, projected: 1007_00 },
                    },
                ],
            });
        });

        it('groups the movements of different days of a month in one row', async () => {
            await realized('I', 300_00, '2026-10-03');
            await realized('E', 40_00, '2026-10-28');

            await planned('I', 5_00, '2026-10-10');
            await planned('E', 2_00, '2026-10-31');

            await transfer(other.id, account.id, 100_00, '2026-10-02');
            await transfer(account.id, other.id, 25_00, '2026-10-30');

            await expect(
                service.monthly(user.id, account.id, {
                    from: '2026-10',
                    to: '2026-10',
                }),
            ).resolves.toMatchObject({
                periods: [
                    {
                        period: '2026-10',
                        confirmed: { income: 300_00, expense: 40_00 },
                        planned: { income: 5_00, expense: 2_00 },
                        transfers: { received: 100_00, sent: 25_00 },
                        result: { confirmed: 260_00, projected: 263_00 },
                        balance: { confirmed: 1335_00, projected: 1338_00 },
                    },
                ],
            });
        });

        it('places each movement on its accounting month, or on the month it was paid when paid earlier', async () => {
            // Planned due in October, accounting month September
            await planned('E', 20_00, '2026-10-10', { month: '2026-09-01' });

            // Paid in October, accounting month September
            await realized('I', 300_00, '2026-10-05', { due: '2026-09-20' });

            // Paid in September, accounting month October
            await realized('E', 100_00, '2026-09-28', { due: '2026-10-05' });

            await expect(
                service.monthly(user.id, account.id, {
                    from: '2026-09',
                    to: '2026-10',
                }),
            ).resolves.toMatchObject({
                periods: [
                    {
                        period: '2026-09',
                        confirmed: { income: 300_00, expense: 100_00 },
                        planned: { income: 0, expense: 20_00 },
                        balance: { confirmed: 1200_00, projected: 1180_00 },
                    },
                ],
            });
        });
    });

    describe('yearly', () => {
        it('covers the whole years of the period', async () => {
            await realized('I', 8_00, '2027-01-01'); // after the period
            await realized('I', 4_00, '2026-12-31'); // last day of the last year
            await realized('I', 2_00, '2025-01-01'); // first day of the first year
            await realized('I', 1_00, '2024-12-31'); // goes to the opening

            await expect(
                service.yearly(user.id, account.id, { from: 2025, to: 2026 }),
            ).resolves.toMatchObject({
                from: '2025-01-01',
                to: '2026-01-01',
                opening: { confirmed: 1001_00, projected: 1001_00 },
                periods: [
                    {
                        period: '2025',
                        confirmed: { income: 2_00, expense: 0 },
                        balance: { confirmed: 1003_00, projected: 1003_00 },
                    },

                    {
                        period: '2026',
                        confirmed: { income: 4_00, expense: 0 },
                        balance: { confirmed: 1007_00, projected: 1007_00 },
                    },
                ],
            });
        });

        it('groups the movements of different months of a year in one row', async () => {
            await realized('I', 300_00, '2026-02-10');
            await realized('E', 40_00, '2026-11-20');

            await planned('I', 5_00, '2026-06-15');
            await planned('E', 2_00, '2026-12-01');

            await transfer(other.id, account.id, 100_00, '2026-03-05');
            await transfer(account.id, other.id, 25_00, '2026-10-30');

            await expect(
                service.yearly(user.id, account.id, { from: 2026, to: 2026 }),
            ).resolves.toMatchObject({
                periods: [
                    {
                        period: '2026',
                        confirmed: { income: 300_00, expense: 40_00 },
                        planned: { income: 5_00, expense: 2_00 },
                        transfers: { received: 100_00, sent: 25_00 },
                        result: { confirmed: 260_00, projected: 263_00 },
                        balance: { confirmed: 1335_00, projected: 1338_00 },
                    },
                ],
            });
        });

        it('places a transaction paid before the year of its accounting month on the year it was paid', async () => {
            // Planned due in 2026, accounting month December 2025
            await planned('E', 20_00, '2026-01-10', { month: '2025-12-01' });

            // Paid in 2026, accounting month December 2025
            await realized('I', 300_00, '2026-01-10', { due: '2025-12-20' });

            // Paid in 2025, accounting month January 2026
            await realized('E', 100_00, '2025-12-28', { due: '2026-01-05' });

            await expect(
                service.yearly(user.id, account.id, { from: 2025, to: 2026 }),
            ).resolves.toMatchObject({
                periods: [
                    {
                        period: '2025',
                        confirmed: { income: 300_00, expense: 100_00 },
                        planned: { income: 0, expense: 20_00 },
                        balance: { confirmed: 1200_00, projected: 1180_00 },
                    },
                ],
            });
        });
    });

    const cases: ViewCase[] = [
        {
            name: 'daily',
            call: (userId, accountId) =>
                service.daily(userId, accountId, dailyPeriod),

            bounds: dailyPeriod,

            label: {
                first: '2026-11-14',
                second: '2026-11-25',
            },

            date: {
                before: '2026-11-05',
                first: '2026-11-14',
                second: '2026-11-25',
                after: '2026-12-05',
            },
        },

        {
            name: 'monthly',
            call: (userId, accountId) =>
                service.monthly(userId, accountId, {
                    from: '2026-09',
                    to: '2026-12',
                }),

            bounds: {
                from: '2026-09-01',
                to: '2026-12-01',
            },

            label: {
                first: '2026-09',
                second: '2026-12',
            },

            date: {
                before: '2026-08-15',
                first: '2026-09-01',
                second: '2026-12-10',
                after: '2027-01-15',
            },
        },

        {
            name: 'yearly',
            call: (userId, accountId) =>
                service.yearly(userId, accountId, { from: 2026, to: 2028 }),

            bounds: {
                from: '2026-01-01',
                to: '2028-01-01',
            },

            label: {
                first: '2026',
                second: '2027',
            },

            date: {
                before: '2025-01-15',
                first: '2026-01-01',
                second: '2027-06-15',
                after: '2029-01-15',
            },
        },
    ];

    describe('common', () => {
        for (const c of cases) {
            describe(c.name, () => {
                it('rejects when the account does not exist', async () => {
                    await expect(c.call(user.id, -1)).rejects.toThrow(
                        AccountNotFoundError,
                    );
                });

                it('rejects when the account belongs to another user', async () => {
                    const otherUser = await createUser(db);

                    await expect(
                        c.call(otherUser.id, account.id),
                    ).rejects.toThrow(AccountNotFoundError);
                });

                it('returns the account, the bounds and the opening when there are no movements in the period', async () => {
                    await realized('I', 200_00, c.date.before);

                    await expect(c.call(user.id, account.id)).resolves.toEqual({
                        accountId: account.id,
                        ...c.bounds,

                        periods: [],
                        opening: { confirmed: 1200_00, projected: 1200_00 },
                    });
                });

                it('aggregates different movements of the same period in one row', async () => {
                    await realized('I', 1_00, c.date.second);
                    await realized('I', 1_00, c.date.first);
                    await realized('E', 40_00, c.date.first);
                    await realized('I', 300_00, c.date.first, {
                        amount: 400_00,
                    });

                    await planned('E', 26_00, c.date.second);
                    await planned('I', 100_00, c.date.first);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        periods: [
                            {
                                period: c.label.first,
                                confirmed: { income: 301_00, expense: 40_00 },
                                planned: { income: 100_00, expense: 0 },
                            },

                            {
                                period: c.label.second,
                                confirmed: { income: 1_00, expense: 0 },
                                planned: { income: 0, expense: 26_00 },
                            },
                        ],
                    });
                });

                it('calculates the results and the cumulative balance', async () => {
                    // Opening
                    await realized('I', 500_00, c.date.before);
                    await planned('E', 100_00, c.date.before);

                    // Movements
                    await realized('I', 7_00, c.date.second);
                    await planned('I', 10_00, c.date.first);
                    await realized('E', 50_00, c.date.first);
                    await planned('E', 80_00, c.date.first);
                    await realized('I', 300_00, c.date.first);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        opening: {
                            confirmed: 1500_00,
                            projected: 1400_00,
                        },

                        periods: [
                            {
                                period: c.label.first,

                                result: {
                                    confirmed: 250_00,
                                    projected: 180_00,
                                },

                                balance: {
                                    confirmed: 1750_00,
                                    projected: 1580_00,
                                },
                            },

                            {
                                period: c.label.second,

                                result: {
                                    confirmed: 7_00,
                                    projected: 7_00,
                                },

                                balance: {
                                    confirmed: 1757_00,
                                    projected: 1587_00,
                                },
                            },
                        ],
                    });
                });

                it('includes transfers in the balance but not in the result', async () => {
                    await realized('I', 10_00, c.date.first);
                    await transfer(other.id, account.id, 100_00, c.date.first);
                    await transfer(account.id, other.id, 30_00, c.date.first);

                    // A period with transfers only
                    await transfer(account.id, other.id, 20_00, c.date.second);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        periods: [
                            {
                                period: c.label.first,

                                result: {
                                    confirmed: 10_00,
                                    projected: 10_00,
                                },

                                balance: {
                                    confirmed: 1080_00,
                                    projected: 1080_00,
                                },
                            },

                            {
                                period: c.label.second,

                                result: {
                                    confirmed: 0,
                                    projected: 0,
                                },

                                balance: {
                                    confirmed: 1060_00,
                                    projected: 1060_00,
                                },
                            },
                        ],
                    });
                });

                it('shows a reversal on the period of the reversal date, keeping the original where it was', async () => {
                    const expense = await realized('E', 40_00, c.date.first);
                    await reverse(expense.id, c.date.second);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        periods: [
                            {
                                period: c.label.first,

                                confirmed: {
                                    income: 0,
                                    expense: 40_00,
                                },

                                balance: {
                                    confirmed: 960_00,
                                    projected: 960_00,
                                },
                            },
                            {
                                period: c.label.second,

                                confirmed: {
                                    income: 0,
                                    expense: -40_00,
                                },

                                result: {
                                    confirmed: 40_00,
                                    projected: 40_00,
                                },

                                balance: {
                                    confirmed: 1000_00,
                                    projected: 1000_00,
                                },
                            },
                        ],
                    });
                });

                it('ignores movements after the period', async () => {
                    await realized('I', 1_00, c.date.after);
                    await planned('E', 2_00, c.date.after);
                    await transfer(other.id, account.id, 3_00, c.date.after);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        periods: [],
                        opening: {
                            confirmed: 1000_00,
                            projected: 1000_00,
                        },
                    });
                });

                it('ignores the movements of other accounts', async () => {
                    const third = await createAccount(
                        db,
                        user.id,
                        undefined,
                        0,
                    );

                    // The only movement that belongs to the account
                    await realized('I', 10_00, c.date.first);

                    // Movements of another account
                    await realized('I', 500_00, c.date.first, { on: other });
                    await realized('I', 900_00, c.date.before, { on: other });
                    await planned('E', 60_00, c.date.first, { on: other });

                    // Transfers between other accounts
                    await transfer(other.id, third.id, 70_00, c.date.first);
                    await transfer(third.id, other.id, 80_00, c.date.before);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        opening: { confirmed: 1000_00, projected: 1000_00 },
                        periods: [
                            {
                                period: c.label.first,

                                confirmed: {
                                    income: 10_00,
                                    expense: 0,
                                },

                                planned: {
                                    income: 0,
                                    expense: 0,
                                },

                                transfers: {
                                    received: 0,
                                    sent: 0,
                                },

                                result: {
                                    confirmed: 10_00,
                                    projected: 10_00,
                                },

                                balance: {
                                    confirmed: 1010_00,
                                    projected: 1010_00,
                                },
                            },
                        ],
                    });
                });

                it('ignores canceled transactions', async () => {
                    const inPeriod = await planned('E', 20_00, c.date.first);
                    const beforePeriod = await planned(
                        'I',
                        30_00,
                        c.date.before,
                    );

                    await cancel(inPeriod.id);
                    await cancel(beforePeriod.id);

                    await expect(
                        c.call(user.id, account.id),
                    ).resolves.toMatchObject({
                        periods: [],
                        opening: { confirmed: 1000_00, projected: 1000_00 },
                    });
                });
            });
        }
    });
});
