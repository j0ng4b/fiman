export type Balance = {
    /** Realized movements only. */
    confirmed: number;

    /** Realized and planned movements. */
    projected: number;
};

export type BalanceGranularity = 'day' | 'month' | 'year';
