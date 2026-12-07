import type { IsoDate } from '../common/dates.ts';

export class TransferNotFoundError extends Error {
    readonly code = 'TRANSFER_NOT_FOUND';

    constructor(readonly id: number) {
        super(`Transfer with ID ${id} not found`);
        this.name = TransferNotFoundError.name;
    }
}

// RN-054
export class TransferBeforeAccountStartError extends Error {
    readonly code = 'TRANSFER_BEFORE_ACCOUNT_START';

    constructor(
        readonly date: IsoDate,
        readonly accountId: number,
        readonly accountStart: IsoDate,
    ) {
        super(
            `Transfer date ${date} is before the start date ${accountStart} of account ${accountId}`,
        );
        this.name = TransferBeforeAccountStartError.name;
    }
}

// RN-032
export class TransferInsufficientBalanceError extends Error {
    readonly code = 'TRANSFER_INSUFFICIENT_BALANCE';

    constructor(
        readonly accountId: number,
        readonly amount: number,
        readonly balance: number,
    ) {
        super(
            `Insufficient balance ${balance} in account ${accountId} to transfer ${amount}`,
        );
        this.name = TransferInsufficientBalanceError.name;
    }
}
