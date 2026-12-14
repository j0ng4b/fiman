import type { SQL, SQLWrapper } from 'drizzle-orm';
import { and, eq, isNotNull, sql } from 'drizzle-orm';
import { QueryBuilder } from 'drizzle-orm/pg-core';

import type { EntryType } from '../common/dto.ts';
import { transactionsTable } from '../transactions/transactions.schema.ts';
import { transfersTable } from '../transfers/transfers.schema.ts';

import type { BalanceGranularity } from './balance.types.ts';

export type MovementAmountColumn =
    | 'confirmedIncome'
    | 'confirmedExpense'
    | 'plannedIncome'
    | 'plannedExpense'
    | 'transfersReceived'
    | 'transfersSent';

/** The amount when the transaction has the given type, 0 otherwise. */
function whenType(type: EntryType, amount: SQLWrapper): SQL<number> {
    return sql<number>`CASE
        WHEN ${transactionsTable.type} = ${type} THEN ${amount}
        ELSE 0
    END`;
}

/**
 * Returns the date corresponding to the start of the period containing the
 * given date, according to the view granularity.
 *
 * @param granularity - Granularity of the view.
 * @param date - Date of the movement.
 *
 * @returns The start date of the corresponding period.
 */
function startOfPeriod(granularity: BalanceGranularity, date: SQLWrapper) {
    if (granularity === 'day') {
        return date;
    }

    return sql`
        date_trunc(
            ${sql.raw(`'${granularity}'`)},
            ${date}::timestamp
        )::date
    `;
}

/**
 * Columns of a movement, always in the same order.
 *
 * @param occurredOn - Day the movement counts on.
 * @param amounts - The amounts the movement carries; the others are zero.
 *
 * @returns The columns of a movement, with the date aliased as `occurred_on`.
 */
function movementFields(
    occurredOn: SQLWrapper,
    amounts: Partial<Record<MovementAmountColumn, SQLWrapper>>,
) {
    const amount = (column: MovementAmountColumn) =>
        amounts[column] ?? sql<number>`0`;

    return {
        occurredOn: sql<string>`${occurredOn}`.as('occurred_on'),

        confirmedIncome: sql<number>`${amount('confirmedIncome')}`.as(
            'confirmed_income',
        ),

        confirmedExpense: sql<number>`${amount('confirmedExpense')}`.as(
            'confirmed_expense',
        ),

        plannedIncome: sql<number>`${amount('plannedIncome')}`.as(
            'planned_income',
        ),

        plannedExpense: sql<number>`${amount('plannedExpense')}`.as(
            'planned_expense',
        ),

        transfersReceived: sql<number>`${amount('transfersReceived')}`.as(
            'transfers_received',
        ),

        transfersSent: sql<number>`${amount('transfersSent')}`.as(
            'transfers_sent',
        ),
    };
}

/**
 * Every movement of an account as one row per event, with the amount in the
 * column that says what it is. The branches follow the rules:
 *
 * 1. Realized transactions, with the realized amount: on the realized date in the
 *    daily view (RN-036), on the accounting month, or on the month of the
 *    realized date when paid earlier (RN-078 and RN-079).
 * 2. Reversals, on the reversal date, as a negative adjustment (RN-067, RN-068,
 *    RN-082 and RN-083). The original transaction keeps its own period.
 * 3. Planned transactions: on the due date in the daily view (overdue ones stay
 *    there, RN-034), on the accounting month otherwise.
 * 4. Transfers received and 5. sent, on the transfer date (RN-071, RN-072 and
 *    RN-073).
 *
 * Canceled transactions appear in none of them (RN-060).
 *
 * All movement dates are normalized to the start of their respective periods,
 * according to the view granularity.
 *
 * @param accountId - ID of the account.
 * @param granularity - Granularity of the view.
 *
 * @returns A CTE named `movements`.
 */
export function movementsOf(
    accountId: number,
    granularity: BalanceGranularity,
) {
    const t = transactionsTable;
    const tf = transfersTable;
    const qb = new QueryBuilder();

    const realizedOn =
        granularity === 'day'
            ? t.transactionDate
            : sql`LEAST(
                date_trunc('month', ${t.transactionDate})::date,
                ${t.accountingMonth}
            )`;
    const plannedOn = granularity === 'day' ? t.dueDate : t.accountingMonth;

    const realized = qb
        .select(
            movementFields(startOfPeriod(granularity, realizedOn), {
                confirmedIncome: whenType('I', t.paidAmount),
                confirmedExpense: whenType('E', t.paidAmount),
            }),
        )
        .from(t)
        .where(and(eq(t.accountId, accountId), eq(t.status, 'C')));

    const reversals = qb
        .select(
            movementFields(startOfPeriod(granularity, t.reversalDate), {
                confirmedIncome: whenType('I', sql`-${t.paidAmount}`),
                confirmedExpense: whenType('E', sql`-${t.paidAmount}`),
            }),
        )
        .from(t)
        .where(
            and(
                eq(t.accountId, accountId),
                eq(t.status, 'C'),
                isNotNull(t.reversalDate),
            ),
        );

    const planned = qb
        .select(
            movementFields(startOfPeriod(granularity, plannedOn), {
                plannedIncome: whenType('I', t.amount),
                plannedExpense: whenType('E', t.amount),
            }),
        )
        .from(t)
        .where(and(eq(t.accountId, accountId), eq(t.status, 'P')));

    const received = qb
        .select(
            movementFields(startOfPeriod(granularity, tf.date), {
                transfersReceived: tf.amount,
            }),
        )
        .from(tf)
        .where(eq(tf.toAccountId, accountId));

    const sent = qb
        .select(
            movementFields(startOfPeriod(granularity, tf.date), {
                transfersSent: tf.amount,
            }),
        )
        .from(tf)
        .where(eq(tf.fromAccountId, accountId));

    return qb
        .$with('movements')
        .as(
            realized
                .unionAll(reversals)
                .unionAll(planned)
                .unionAll(received)
                .unionAll(sent),
        );
}
