import { Module } from '@nestjs/common';

import { BalanceModule } from '../balance/balance.module.ts';
import { DatabaseModule } from '../database/database.module.ts';

import { TransfersController } from './transfers.controller.ts';
import { TransfersService } from './transfers.service.ts';

@Module({
    imports: [DatabaseModule, BalanceModule],
    controllers: [TransfersController],
    providers: [TransfersService],
    exports: [TransfersService],
})
export class TransfersModule {}
