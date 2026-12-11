import type { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Category } from '../../src/categories/categories.schema.ts';
import type { IsoDate } from '../../src/common/dates.ts';
import type { EntryType } from '../../src/common/dto.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { Transaction } from '../../src/transactions/transactions.schema.ts';
import type { User } from '../../src/users/users.schema.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';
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

type RealizedOptions = { on?: Account };
type PlannedOptions = { on?: Account };
type Patch = { reversalDate?: IsoDate };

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
        amount: number,
        date: IsoDate,
        { on = account }: RealizedOptions = {},
    ) {
        return createRealizedTransaction(
            db,
            user.id,
            on.id,
            categoryOf(type).id,
            type,
            amount,
            amount,
            date,
        );
    }

    async function planned(
        type: EntryType,
        amount: number,
        due: IsoDate,
        { on = account }: PlannedOptions = {},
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
        it.todo('returns confirmed and planned balance until before of the date', async () => {});

        it.todo('excludes the movements on the date itself', async () => {});

        describe('daily granularity', () => {
            it.todo('places realized transactions on the realized date and planned ones on the due date', async () => {});
        });

        describe('monthly granularity', () => {
            it.todo('places transactions on the accounting month, not on the realized or due date', async () => {});

            it.todo('places transfers on the month of the transfer date', async () => {});

            it.todo('keeps the original on its accounting month and the reversal on the month of the reversal date', async () => {});
        });

        describe('yearly granularity', () => {
            it.todo('places transactions on the year of the accounting month', async () => {});

            it.todo('places the reversal on the year of the reversal date', async () => {});
        });
    });
});
