import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Post,
    Query,
    UseFilters,
} from '@nestjs/common';

import type { Page } from '../common/page.ts';
import { idParamSchema } from '../common/dto.ts';

import type {
    CreateTransferDto,
    ListTransfersQuery,
    UpdateTransferDto,
} from './transfers.dto.ts';
import type { Transfer } from './transfers.schema.ts';
import {
    createTransferSchema,
    listTransfersQuerySchema,
    updateTransferSchema,
} from './transfers.dto.ts';
import { TransfersExceptionFilter } from './transfers.filter.ts';
import { TransfersService } from './transfers.service.ts';

@Controller('/users/:userId/transfers')
@UseFilters(TransfersExceptionFilter)
export class TransfersController {
    constructor(private readonly transfersService: TransfersService) {}

    @Get(':transferId')
    async findById(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Param('transferId', { schema: idParamSchema }) transferId: number,
    ): Promise<Transfer> {
        return await this.transfersService.findById(userId, transferId);
    }

    @Get()
    async findAll(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Query({ schema: listTransfersQuerySchema }) query: ListTransfersQuery,
    ): Promise<Page<Transfer>> {
        return await this.transfersService.findAll(userId, query);
    }

    @Post()
    async create(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Body({ schema: createTransferSchema }) data: CreateTransferDto,
    ): Promise<Transfer> {
        return await this.transfersService.create(userId, data);
    }

    @Patch(':transferId')
    async update(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Param('transferId', { schema: idParamSchema }) transferId: number,
        @Body({ schema: updateTransferSchema }) data: UpdateTransferDto,
    ): Promise<Transfer> {
        return await this.transfersService.update(userId, transferId, data);
    }
}
