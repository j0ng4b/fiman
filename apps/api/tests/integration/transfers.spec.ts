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
});
