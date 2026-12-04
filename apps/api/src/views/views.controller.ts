import { Controller, Get, Param, Query, UseFilters } from '@nestjs/common';

import { AccountsExceptionFilter } from '../accounts/accounts.filter.ts';
import { idParamSchema } from '../common/dto.ts';

import type {
    DailyViewQuery,
    MonthlyViewQuery,
    YearlyViewQuery,
} from './views.dto.ts';
import type { PeriodView } from './views.types.ts';
import {
    dailyViewQuerySchema,
    monthlyViewQuerySchema,
    yearlyViewQuerySchema,
} from './views.dto.ts';
import { ViewsService } from './views.service.ts';

@Controller('/users/:userId/accounts/:accountId')
@UseFilters(AccountsExceptionFilter)
export class ViewsController {
    constructor(private readonly viewsService: ViewsService) {}

    @Get('daily')
    async daily(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Param('accountId', { schema: idParamSchema }) accountId: number,
        @Query({ schema: dailyViewQuerySchema }) query: DailyViewQuery,
    ): Promise<PeriodView> {
        return this.viewsService.daily(userId, accountId, query);
    }

    @Get('monthly')
    async monthly(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Param('accountId', { schema: idParamSchema }) accountId: number,
        @Query({ schema: monthlyViewQuerySchema }) query: MonthlyViewQuery,
    ): Promise<PeriodView> {
        return this.viewsService.monthly(userId, accountId, query);
    }

    @Get('yearly')
    async yearly(
        @Param('userId', { schema: idParamSchema }) userId: number,
        @Param('accountId', { schema: idParamSchema }) accountId: number,
        @Query({ schema: yearlyViewQuerySchema }) query: YearlyViewQuery,
    ): Promise<PeriodView> {
        return this.viewsService.yearly(userId, accountId, query);
    }
}
