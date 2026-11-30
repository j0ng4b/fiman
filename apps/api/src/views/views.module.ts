import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.ts';

import { ViewsController } from './views.controller.ts';
import { ViewsService } from './views.service.ts';

@Module({
    imports: [DatabaseModule],
    providers: [ViewsService],
    controllers: [ViewsController],
    exports: [ViewsService],
})
export class ViewsModule {}
