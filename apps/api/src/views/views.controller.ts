import { Controller, Get, Param, Query, UseFilters } from '@nestjs/common';

import { AccountsExceptionFilter } from '../accounts/accounts.filter.ts';
import { idParamSchema } from '../common/dto.ts';

import type { DailyViewQuery } from './views.dto.ts';
import { dailyViewQuerySchema } from './views.dto.ts';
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
    ) {
        return this.viewsService.daily(userId, accountId, query);
    }
}
