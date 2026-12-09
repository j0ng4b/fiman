import {
    Body,
    Controller,
    Get,
    NotFoundException,
    Param,
    Patch,
    Post,
    Query,
    UseFilters,
} from '@nestjs/common';

import { idParamSchema } from '../common/dto.ts';

import type {
    CreateUserDto,
    ListUserQuery,
    UpdateUserDto,
} from './users.dto.ts';
import {
    createUserSchema,
    listUserQuerySchema,
    updateUserSchema,
} from './users.dto.ts';
import { UserNotFoundError } from './users.exceptions.ts';
import { UserExceptionFilter } from './users.filter.ts';
import { UsersService } from './users.service.ts';

@Controller('/users')
@UseFilters(UserExceptionFilter)
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get(':id')
    async findById(@Param('id', { schema: idParamSchema }) id: number) {
        try {
            return await this.usersService.findById(id);
        } catch (error) {
            if (error instanceof UserNotFoundError) {
                throw new NotFoundException(error.message);
            }

            throw error;
        }
    }

    @Get()
    async findAll(
        @Query({ schema: listUserQuerySchema }) query: ListUserQuery,
    ) {
        return await this.usersService.findAll(query);
    }

    @Post()
    async create(@Body({ schema: createUserSchema }) body: CreateUserDto) {
        return await this.usersService.create(body);
    }

    @Patch(':id')
    async update(
        @Param('id', { schema: idParamSchema }) id: number,
        @Body({ schema: updateUserSchema }) body: UpdateUserDto,
    ) {
        try {
            return await this.usersService.update(id, body);
        } catch (error) {
            if (error instanceof UserNotFoundError) {
                throw new NotFoundException(error.message);
            }

            throw error;
        }
    }
}
