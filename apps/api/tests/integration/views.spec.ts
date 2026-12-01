import type { Pool } from 'pg';
import { inject } from 'vitest';

import type { Account } from '../../src/accounts/accounts.schema.ts';
import type { Database } from '../../src/database/database.types.ts';
import type { User } from '../../src/users/users.schema.ts';
import { AccountNotFoundError } from '../../src/accounts/accounts.exceptions.ts';
import { today, tomorrow, yesterday } from '../../src/common/dates.ts';
import { ViewsService } from '../../src/views/views.service.ts';

import { createTestDatabase, resetDatabase } from './helpers/database.ts';
import { createAccount, createUser } from './helpers/factories.ts';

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
            it('returns the initial balance when there are no movements', async () => {});

            it('includes previous realized movements', async () => {});

            it('includes previous planned movements only in the projected balance', async () => {});

            it('includes previous transfers', async () => {});

            it('accounts for previous reversals', async () => {});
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
