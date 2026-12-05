import type { IsoDate } from '../common/dates.ts';

export type Balance = {
    confirmed: number;
    projected: number;
};

export type PeriodEntry = {
    // Formats:
    //   YYYY-MM-DD  (daily)
    //   YYYY-MM     (monthly)
    //   YYYY        (yearly)
    period: IsoDate;

    confirmed: {
        income: number;
        expense: number;
    };

    planned: {
        income: number;
        expense: number;
    };

    transfers: {
        received: number;
        sent: number;
    };

    // Income minus expense of the period (transfers excluded).
    result: Balance;

    // Balance at the end of the period.
    balance: Balance;
};

export type PeriodView = {
    accountId: number;
    from: IsoDate;
    to: IsoDate;

    // Balance at the end of the period before the first one asked.
    opening: Balance;

    // Periods with movements only, in order.
    periods: PeriodEntry[];
};
