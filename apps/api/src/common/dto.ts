import { z } from 'zod';

import type { IsoDate } from './dates.ts';

export const INT32_MAX = 2_147_483_647;

// Used when listing
export const LIST_LIMIT_MAX = 200;
export const LIST_LIMIT_DEFAULT = 25;

export const idSchema = z.int32().positive().max(INT32_MAX);

export const idParamSchema = z.coerce.number().pipe(idSchema);

export const amountSchema = z.int32().positive();

export const dateSchema = z.iso.date().transform((value) => value as IsoDate);

export const monthStartSchema = z.iso
    .date()
    .refine((data) => data.endsWith('-01'), {
        error: 'Must be the first day of a month',
    });

export const nameSchema = z.string().trim().min(1).max(100);

export const descriptionSchema = z.string().trim().min(1).max(255);

/** I = income, E = Expense. */
export const ENTRY_TYPES = ['I', 'E'] as const;
export const entryTypeSchema = z.enum(ENTRY_TYPES);
export type EntryType = z.infer<typeof entryTypeSchema>;

export const setActiveSchema = z.object({ active: z.boolean() });
export type SetActiveDto = z.infer<typeof setActiveSchema>;

export const baseListQuerySchema = z.strictObject({
    from: dateSchema.optional(),
    to: dateSchema.optional(),

    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(LIST_LIMIT_MAX)
        .default(LIST_LIMIT_DEFAULT),
    offset: z.coerce.number().int().min(0).max(INT32_MAX).default(0),
});

/**
 * Standalone refinement: Zod 4 does not preserve refinements in pick/omit, so
 * the refinement needs to be extracted to be applied on demand.
 *
 * See: https://github.com/colinhacks/zod/issues/5192.
 */
export const dateRangeRefinement = z.refine<{
    from?: z.output<typeof dateSchema>;
    to?: z.output<typeof dateSchema>;
}>(
    (query) =>
        query.from === undefined ||
        query.to === undefined ||
        query.from <= query.to,
    {
        path: ['to'],
        error: 'The end date cannot be before the start date',
    },
);
