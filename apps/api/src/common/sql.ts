import type { SQL, SQLWrapper } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

/** Sum of an expression, as a number. */
export function total(expression: SQLWrapper): SQL<number> {
    return sql<number>`COALESCE(SUM(${expression}), 0)`.mapWith(Number);
}
