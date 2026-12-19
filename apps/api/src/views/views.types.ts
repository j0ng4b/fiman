import type { Balance } from '../balance/balance.types.ts';
import type { IsoDate } from '../common/dates.ts';

export type PeriodEntry = {
    /**
     * Label of the period, by granularity:
     *
     * - `YYYY-MM-DD` (daily)
     * - `YYYY-MM` (monthly)
     * - `YYYY` (yearly)
     */
    period: string;

    /** Realized transactions of the period, at the paid amount. */
    confirmed: {
        income: number;
        expense: number;
    };

    /** Planned transactions of the period, at the planned amount. */
    planned: {
        income: number;
        expense: number;
    };

    /** Transfers move the balance, but are neither income nor expense. */
    transfers: {
        received: number;
        sent: number;
    };

    /**
     * Result of the period, transfers excluded: `confirmed` is the realized
     * income minus the realized expense; `projected` adds the planned income
     * minus the planned expense.
     */
    result: Balance;

    /** Balance at the end of the period, transfers included. */
    balance: Balance;
};

export type PeriodView = {
    accountId: number;

    /**
     * First day of the first period (`YYYY-MM-01` monthly, `YYYY-01-01`
     * yearly).
     */
    from: IsoDate;

    /** First day of the last period, which is included. */
    to: IsoDate;

    /** Balance immediately before `from`. */
    opening: Balance;

    /** Only the periods with movements, in chronological order. */
    periods: PeriodEntry[];
};
