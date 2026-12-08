import { z } from 'zod';

import { today } from '../common/dates.ts';
import {
    amountSchema,
    baseListQuerySchema,
    dateSchema,
    descriptionSchema,
    idSchema,
} from '../common/dto.ts';

export const createTransferSchema = z
    .object({
        fromAccountId: idSchema,
        toAccountId: idSchema,
        amount: amountSchema,
        date: dateSchema
            // RN-042
            .refine((date) => date <= today(), {
                error: 'Transfer date cannot be in the future',
            })
            // RN-066
            .default(() => today()),
        description: descriptionSchema.nullish(),
    })
    // RN-065
    .refine((data) => data.fromAccountId !== data.toAccountId, {
        path: ['toAccountId'],
        error: 'Source and destination accounts must be different',
    });
export type CreateTransferDto = z.infer<typeof createTransferSchema>;

// RN-041
export const updateTransferSchema = z.strictObject({
    description: descriptionSchema.nullable(),
});
export type UpdateTransferDto = z.infer<typeof updateTransferSchema>;

export const listTransfersQuerySchema = baseListQuerySchema.extend({
    fromAccountId: idSchema.optional(),
    toAccountId: idSchema.optional(),
});
export type ListTransfersQuery = z.infer<typeof listTransfersQuerySchema>;
