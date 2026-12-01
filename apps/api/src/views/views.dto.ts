import { z } from 'zod';

import { dateSchema } from '../common/dto.ts';

export const dailyViewQuerySchema = z
    .strictObject({
        from: dateSchema,
        to: dateSchema,
    })
    .refine((query) => query.from <= query.to, {
        path: ['to'],
        error: 'The end date cannot be before the start date',
    });
export type DailyViewQuery = z.infer<typeof dailyViewQuerySchema>;
