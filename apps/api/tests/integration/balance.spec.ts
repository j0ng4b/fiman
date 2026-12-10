import type { Pool } from 'pg';
import { inject } from 'vitest';

import type { Database } from '../../src/database/database.types.ts';
import { BalanceService } from '../../src/balance/balance.service.ts';

import { createTestDatabase, resetDatabase } from './helpers/database.ts';

describe('BalanceService', () => {
    let db: Database;
    let pool: Pool;
    let service: BalanceService;

    beforeAll(() => {
        ({ db, pool } = createTestDatabase(inject('databaseUrl')));
        service = new BalanceService(db);
    });

    beforeEach(async () => {
        await resetDatabase(db);
    });

    afterAll(async () => {
        await pool.end();
    });

    describe('getCurrent', () => {
        it.todo('returns the initial balance when the account has no movements', async () => {});

        it.todo('returns the calculated balance, up to today inclusive', async () => {});

        it.todo('ignores planned transactions, including overdue ones', async () => {});

        it.todo('stops counting a transaction reversed today', async () => {});

        it.todo('still counts a transaction whose reversal date is in the future', async () => {});
    });

    describe('getProjected', () => {
        it.todo('includes planned transactions due on the date and excludes those due the day after', async () => {});

        it.todo('ignores canceled transactions', async () => {});

        it.todo('ignores movements of other accounts: transactions, planned ones and transfers', async () => {});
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
