import { IsoDate } from '../common/dates.ts';

export type Balance = {
    confirmed: number;
    projected: number;
};

export type DailyEntry = {
    date: IsoDate;

    /** Realized amounts of the day, net of reversals made that day. */
    confirmed: {
        income: number;
        expense: number;
    };

    /** Planned amounts due on the day, overdue ones included. */
    planned: {
        income: number;
        expense: number;
    };

    transfers: {
        received: number;
        sent: number;
    };

    /** Income minus expense of the day (transfers excluded). */
    result: Balance;

    /** Balance at the end of the day. */
    balance: Balance;
};

export type DailyView = {
    accountId: number;
    from: IsoDate;
    to: IsoDate;

    /** Balance at the end of the day before `from`. */
    opening: Balance;

    /** Days with movements only, in order. */
    days: DailyEntry[];
};
