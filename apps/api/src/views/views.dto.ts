import { z } from 'zod';

import { dateSchema } from '../common/dto.ts';

const MAX_MONTHS = 120;
const MAX_YEARS = 60;

const monthIndex = (month: string) =>
    Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7));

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

const monthSchema = z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Must be YYYY-MM');
export const monthlyViewQuerySchema = z
    .strictObject({
        from: monthSchema,
        to: monthSchema,
    })
    .refine((query) => query.from <= query.to, {
        path: ['to'],
        error: 'The end date cannot be before the start date',
    })
    .refine(
        (query) => monthIndex(query.to) - monthIndex(query.from) <= MAX_MONTHS,
        {
            path: ['to'],
            error: `The period cannot exceed ${MAX_MONTHS} months`,
        },
    );
export type MonthlyViewQuery = z.infer<typeof monthlyViewQuerySchema>;

const yearSchema = z.coerce.number().int().min(1900).max(2999);
export const yearlyViewQuerySchema = z
    .strictObject({
        from: yearSchema,
        to: yearSchema,
    })
    .refine((query) => query.from <= query.to, {
        path: ['to'],
        error: 'The end date cannot be before the start date',
    })
    .refine((query) => query.to - query.from <= MAX_YEARS, {
        path: ['to'],
        error: `The period cannot exceed ${MAX_YEARS} years`,
    });
export type YearlyViewQuery = z.infer<typeof yearlyViewQuerySchema>;
