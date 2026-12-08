import { z } from 'zod';

import { today } from '../common/dates.ts';
import {
    amountSchema,
    baseListQuerySchema,
    dateSchema,
    descriptionSchema,
    entryTypeSchema,
    idParamSchema,
    idSchema,
    monthStartSchema,
} from '../common/dto.ts';

import { TRANSACTION_STATUSES } from './transactions.schema.ts';

export const TRANSACTION_DATE_FIELDS = [
    'dueDate',
    'transactionDate',
    'accountingMonth',
] as const;
export type TransactionDateField = (typeof TRANSACTION_DATE_FIELDS)[number];

export const transactionStatusSchema = z.enum(TRANSACTION_STATUSES);
export type TransactionStatus = z.infer<typeof transactionStatusSchema>;

const baseTransactionSchema = z.strictObject({
    type: entryTypeSchema,
    description: descriptionSchema,
    accountingMonth: monthStartSchema.optional(), // default: month of the due date
    accountId: idSchema,
    categoryId: idSchema.optional(), // default: system category of the type
});

const plannedSchema = baseTransactionSchema.extend({
    status: z.literal('P'),
    amount: amountSchema,
    dueDate: dateSchema,
});

// The planned amount and due date of a realized transaction are derived from
// the realized ones (RN-014), so the client does not send them.
const realizedSchema = baseTransactionSchema.extend({
    status: z.literal('C'),
    paidAmount: amountSchema,

    // RN-056
    transactionDate: dateSchema
        .default(today())
        .refine((date) => date <= today(), {
            error: 'The transaction date cannot be in the future',
        }),
});

export const createTransactionSchema = z.discriminatedUnion('status', [
    plannedSchema,
    realizedSchema,
]);
export type CreateTransactionDto = z.infer<typeof createTransactionSchema>;

// The type, the account and the status are not editable here: the status
// changes through realize, cancel and reverse. What a realized transaction
// accepts (description and category only) depends on its state, so the
// service enforces it.
export const updateTransactionSchema = z
    .strictObject({
        description: descriptionSchema,
        amount: amountSchema,
        dueDate: dateSchema,
        accountingMonth: monthStartSchema,
        categoryId: idSchema,
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        error: 'At least one field should be provided!',
    });
export type UpdateTransactionDto = z.infer<typeof updateTransactionSchema>;

export const realizeTransactionSchema = z.strictObject({
    paidAmount: amountSchema,

    // RN-013
    transactionDate: dateSchema
        .default(today())
        .refine((date) => date <= today(), {
            error: 'The transaction date cannot be in the future',
        }),
});
export type RealizeTransactionDto = z.infer<typeof realizeTransactionSchema>;

export const reverseTransactionSchema = z.strictObject({
    // RN-021
    reversalDate: dateSchema.default(today()),
});
export type ReverseTransactionDto = z.infer<typeof reverseTransactionSchema>;

export const listTransactionsQuerySchema = baseListQuerySchema
    .extend({
        type: entryTypeSchema.optional(),
        status: transactionStatusSchema.optional(),

        dateField: z.enum(TRANSACTION_DATE_FIELDS).default('dueDate'),

        accountId: idParamSchema.optional(),
        categoryId: idParamSchema.optional(),
    })
    .refine(
        (query) =>
            query.from === undefined ||
            query.to === undefined ||
            query.from <= query.to,
        {
            path: ['to'],
            error: 'The end date cannot be before the start date',
        },
    );
export type ListTransactionQuery = z.infer<typeof listTransactionsQuerySchema>;
