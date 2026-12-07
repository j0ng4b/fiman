import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.ts';

import { BalanceService } from './balance.service.ts';

@Module({
    imports: [DatabaseModule],
    providers: [BalanceService],
    exports: [BalanceService],
})
export class BalanceModule {}
