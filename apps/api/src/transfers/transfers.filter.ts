import type { ArgumentsHost, HttpException } from '@nestjs/common';
import {
    BadRequestException,
    Catch,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

import {
    AccountInactiveError,
    AccountNotFoundError,
} from '../accounts/accounts.exceptions.ts';

import {
    TransferBeforeAccountStartError,
    TransferDateInFutureError,
    TransferInsufficientBalanceError,
    TransferNotFoundError,
    TransferSameAccountsError,
} from './transfers.exceptions.ts';

const TRANSFER_ERRORS = [
    TransferDateInFutureError,
    TransferSameAccountsError,
    TransferNotFoundError,
    TransferInsufficientBalanceError,
    TransferBeforeAccountStartError,
    AccountNotFoundError,
    AccountInactiveError,
] as const;

type TransfersError = InstanceType<(typeof TRANSFER_ERRORS)[number]>;

function toHttpException(error: TransfersError): HttpException {
    const options = { errorCode: error.code };

    switch (error.code) {
        case 'TRANSFER_NOT_FOUND':
            return new NotFoundException(error.message, options);

        case 'TRANSFER_DATE_IN_FUTURE':
        case 'TRANSFER_SAME_ACCOUNTS':
        case 'ACCOUNT_NOT_FOUND':
            return new BadRequestException(error.message, options);

        case 'TRANSFER_BEFORE_ACCOUNT_START':
        case 'TRANSFER_INSUFFICIENT_BALANCE':
        case 'ACCOUNT_INACTIVE':
            return new ConflictException(error.message, options);

        default:
            const unreachable: never = error;
            throw unreachable;
    }
}

@Catch(...TRANSFER_ERRORS)
export class TransfersExceptionFilter extends BaseExceptionFilter {
    override catch(exception: TransfersError, host: ArgumentsHost): void {
        super.catch(toHttpException(exception), host);
    }
}
