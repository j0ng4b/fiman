import type { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Category } from '../../src/categories/categories.schema.ts';
import type { EntryType } from '../../src/common/dto.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { Transaction } from '../../src/transactions/transactions.schema.ts';
import type { User } from '../../src/users/users.schema.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';
import { firstOfMonth, type IsoDate } from '../../src/common/dates.ts';
import { transactionsTable } from '../../src/transactions/transactions.schema.ts';

import { createTestDatabase, resetDatabase } from './helpers/database.ts';
import {
    createAccount,
    createCanceledTransaction,
    createCategory,
    createPlannedTransaction,
    createRealizedTransaction,
    createTransfer,
    createUser,
} from './helpers/factories.ts';

const YESTERDAY = '2026-12-09';
const TODAY = '2026-12-10';
const TOMORROW = '2026-12-11';

type RealizedOptions = { due?: IsoDate; on?: Account; amount?: number };
type PlannedOptions = { month?: IsoDate; on?: Account };
type Patch = { reversalDate?: IsoDate; accountingMonth?: IsoDate };

describe('BalanceService', () => {
    let db: Database;
    let pool: Pool;
    let service: BalanceService;

    let user: User;
    let income: Category;
    let expense: Category;
    let account: Account;
    let other: Account;

    beforeAll(() => {
        ({ db, pool } = createTestDatabase(inject('databaseUrl')));
        service = new BalanceService(db);

        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 10, 12));
    });

    beforeEach(async () => {
        await resetDatabase(db);

        user = await createUser(db);
        income = await createCategory(db, user.id, 'I');
        expense = await createCategory(db, user.id, 'E');
        account = await createAccount(db, user.id, undefined, 1_000_00);
        other = await createAccount(db, user.id);
    });

    afterAll(async () => {
        vi.useRealTimers();

        await pool.end();
    });

    const categoryOf = (type: EntryType): Category =>
        type === 'I' ? income : expense;

    const transferIn = (amount: number, date: IsoDate) =>
        createTransfer(db, user.id, other.id, account.id, amount, date);

    const transferOut = (amount: number, date: IsoDate) =>
        createTransfer(db, user.id, account.id, other.id, amount, date);

    async function realized(
        type: EntryType,
        paidAmount: number,
        date: IsoDate,
        { due = date, on = account, amount = paidAmount }: RealizedOptions = {},
    ) {
        return createRealizedTransaction(
            db,
            user.id,
            on.id,
            categoryOf(type).id,
            type,
            amount,
            paidAmount,
            date,
            due,
        );
    }

    async function planned(
        type: EntryType,
        amount: number,
        due: IsoDate,
        { month = firstOfMonth(due), on = account }: PlannedOptions = {},
    ) {
        return createPlannedTransaction(
            db,
            user.id,
            on.id,
            categoryOf(type).id,
            type,
            amount,
            due,
            undefined,
            month,
        );
    }

    async function patch(transaction: Transaction, values: Patch) {
        await db
            .update(transactionsTable)
            .set(values)
            .where(eq(transactionsTable.id, transaction.id));
    }

    describe('getCurrent', () => {
        it('returns the initial balance when the account has no movements', async () => {
            await expect(service.getCurrent(account)).resolves.toBe(1_000_00);
        });

        it('returns the calculated balance, up to today inclusive', async () => {
            await realized('I', 500_00, '2026-12-01');
            await realized('E', 120_00, TODAY);

            await transferIn(200_00, '2026-12-05');
            await transferOut(50_00, TODAY);

            await expect(service.getCurrent(account)).resolves.toBe(1_530_00);
        });

        it('ignores planned transactions, including overdue ones', async () => {
            await realized('I', 100_00, YESTERDAY);

            await planned('I', 300_00, YESTERDAY); // overdue
            await planned('E', 200_00, TOMORROW);

            await expect(service.getCurrent(account)).resolves.toBe(1_100_00);
        });

        it('stops counting a transaction reversed today', async () => {
            const reversed = await realized('I', 300_00, '2026-12-01');
            await patch(reversed, { reversalDate: TODAY });

            await realized('I', 200_00, '2026-12-02');

            await expect(service.getCurrent(account)).resolves.toBe(1_200_00);
        });

        it('still counts a transaction whose reversal date is in the future', async () => {
            const reversed = await realized('E', 100_00, '2026-12-01');
            await patch(reversed, { reversalDate: TOMORROW });

            await expect(service.getCurrent(account)).resolves.toBe(900_00);
        });

        it('uses the paid amount, not the planned one, for realized transactions', async () => {
            await realized('E', 90_00, '2026-12-01', { amount: 100_00 });
            await expect(service.getCurrent(account)).resolves.toBe(910_00);
        });
    });

    describe('getProjected', () => {
        it('includes planned transactions due on the date and excludes those due the day after', async () => {
            await planned('I', 400_00, '2026-12-15');
            await planned('E', 150_00, '2026-12-15');
            await planned('I', 999_00, '2026-12-16'); // excluded

            await expect(
                service.getProjected(account, '2026-12-15'),
            ).resolves.toBe(1_250_00);
        });

        it('ignores canceled transactions', async () => {
            await createCanceledTransaction(
                db,
                user.id,
                account.id,
                expense.id,
                'E',
            );

            await planned('I', 200_00, '2026-12-20');

            await expect(
                service.getProjected(account, '2026-12-31'),
            ).resolves.toBe(1_200_00);
        });

        it('ignores movements of other accounts: transactions, planned ones and transfers', async () => {
            const third = await createAccount(db, user.id);

            await realized('I', 700_00, '2026-12-01', { on: other });

            await planned('E', 300_00, '2026-12-12', { on: other });
            await planned('I', 50_00, '2026-12-20');

            await createTransfer(
                db,
                user.id,
                other.id,
                third.id,
                100_00,
                '2026-12-02',
            );

            await expect(
                service.getProjected(account, '2026-12-31'),
            ).resolves.toBe(1_050_00);
        });
    });

    describe('getOpening', () => {
        it('returns confirmed and planned balance until before of the date', async () => {
            await realized('I', 500_00, '2026-12-01');
            await realized('E', 100_00, '2026-12-02');

            await transferIn(200_00, '2026-12-03');
            await transferOut(50_00, '2026-12-04');

            await planned('I', 300_00, '2026-12-05');
            await planned('E', 80_00, '2026-12-06');

            await expect(
                service.getOpening(account, 'day', '2026-12-10'),
            ).resolves.toEqual({
                confirmed: 1_550_00,
                projected: 1_770_00,
            });
        });

        it('excludes the movements on the date itself', async () => {
            await realized('I', 100_00, YESTERDAY);

            await realized('I', 500_00, TODAY);
            await planned('E', 70_00, TODAY);
            await transferIn(200_00, TODAY);

            await expect(
                service.getOpening(account, 'day', TODAY),
            ).resolves.toEqual({
                confirmed: 1_100_00,
                projected: 1_100_00,
            });
        });

        describe('daily granularity', () => {
            it('places realized transactions on the realized date and planned ones on the due date', async () => {
                // paid before the date, due after it: counts
                await realized('I', 100_00, '2026-12-05', {
                    due: '2026-12-20',
                });

                // paid on the date, due before it: does not count
                await realized('I', 200_00, TODAY, { due: '2026-12-01' });

                // planned: only the one due before the date counts
                await planned('E', 40_00, '2026-12-05');
                await planned('E', 70_00, '2026-12-12');

                await expect(
                    service.getOpening(account, 'day', TODAY),
                ).resolves.toEqual({
                    confirmed: 1_100_00,
                    projected: 1_060_00,
                });
            });
        });

        describe('monthly granularity', () => {
            it('places a transaction paid after its accounting month on the accounting month', async () => {
                // paid in October, accounting month September
                const late = await realized('I', 300_00, '2026-10-05');
                await patch(late, { accountingMonth: '2026-09-01' });

                // planned due in October, accounting month September
                await planned('I', 50_00, '2026-10-10', {
                    month: '2026-09-01',
                });

                await expect(
                    service.getOpening(account, 'month', '2026-10-01'),
                ).resolves.toEqual({
                    confirmed: 1_300_00,
                    projected: 1_350_00,
                });
            });

            it('places a transaction paid before its accounting month on the month it was paid', async () => {
                // paid in September, accounting month October
                await realized('E', 100_00, '2026-09-28', {
                    due: '2026-10-05',
                });

                await expect(
                    service.getOpening(account, 'month', '2026-10-01'),
                ).resolves.toEqual({
                    confirmed: 900_00,
                    projected: 900_00,
                });
            });

            it('places transfers on the month of the transfer date', async () => {
                await transferIn(200_00, '2026-09-30');
                await transferOut(80_00, '2026-10-01');

                await expect(
                    service.getOpening(account, 'month', '2026-10-01'),
                ).resolves.toEqual({
                    confirmed: 1_200_00,
                    projected: 1_200_00,
                });
            });

            it('keeps the original on its accounting month and the reversal on the month of the reversal date', async () => {
                const reversed = await realized('E', 100_00, '2026-09-10');
                await patch(reversed, { reversalDate: '2026-10-05' });

                // October: the expense is already in, the reversal is not
                await expect(
                    service.getOpening(account, 'month', '2026-10-01'),
                ).resolves.toEqual({
                    confirmed: 900_00,
                    projected: 900_00,
                });

                // November: both are in
                await expect(
                    service.getOpening(account, 'month', '2026-11-01'),
                ).resolves.toEqual({
                    confirmed: 1_000_00,
                    projected: 1_000_00,
                });
            });
        });

        describe('yearly granularity', () => {
            it('places a transaction paid after the year of its accounting month on that year', async () => {
                // paid in 2026, accounting month December 2025
                const late = await realized('I', 300_00, '2026-01-10');
                await patch(late, { accountingMonth: '2025-12-01' });

                await expect(
                    service.getOpening(account, 'year', '2026-01-01'),
                ).resolves.toEqual({
                    confirmed: 1_300_00,
                    projected: 1_300_00,
                });
            });

            it('places a transaction paid before the year of its accounting month on the year it was paid', async () => {
                // paid on 2025-12-28, accounting month January 2026
                await realized('E', 100_00, '2025-12-28', {
                    due: '2026-01-05',
                });

                await expect(
                    service.getOpening(account, 'year', '2026-01-01'),
                ).resolves.toEqual({ confirmed: 900_00, projected: 900_00 });
            });

            it('places the reversal on the year of the reversal date', async () => {
                const reversed = await realized('E', 100_00, '2025-12-20');
                await patch(reversed, { reversalDate: '2026-01-05' });

                await expect(
                    service.getOpening(account, 'year', '2026-01-01'),
                ).resolves.toEqual({
                    confirmed: 900_00,
                    projected: 900_00,
                });

                await expect(
                    service.getOpening(account, 'year', '2027-01-01'),
                ).resolves.toEqual({
                    confirmed: 1_000_00,
                    projected: 1_000_00,
                });
            });
        });
    });
});
