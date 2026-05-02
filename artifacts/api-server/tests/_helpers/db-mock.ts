import { vi } from "vitest";

/**
 * Returns a chainable thenable that mimics a drizzle-orm query builder. Every
 * builder method (.from, .where, .orderBy, .limit, .set, .values, .returning)
 * is a no-op that returns the same chainable, and awaiting it resolves to the
 * provided value.
 */
export function chainable<T>(value: T): T extends Promise<infer _> ? T : Promise<T> {
  const obj: Record<string, unknown> = {};
  const methods = [
    "from",
    "where",
    "orderBy",
    "limit",
    "set",
    "values",
    "returning",
    "innerJoin",
    "leftJoin",
    "rightJoin",
    "groupBy",
    "having",
    "offset",
    "onConflictDoNothing",
    "onConflictDoUpdate",
  ];
  for (const m of methods) {
    obj[m] = vi.fn().mockReturnValue(obj);
  }
  obj.then = (onFulfilled: (v: T) => unknown, onRejected?: (err: unknown) => unknown) =>
    Promise.resolve(value).then(onFulfilled, onRejected);
  obj.catch = (onRejected: (err: unknown) => unknown) =>
    Promise.resolve(value).catch(onRejected);
  obj.finally = (onFinally: () => void) => Promise.resolve(value).finally(onFinally);
  return obj as never;
}

/**
 * A FIFO queue of canned responses used by the mocked db. Tests push the
 * results they expect (in the order the code performs db calls) before
 * issuing the request.
 */
export class DbQueue {
  private results: unknown[] = [];

  push(value: unknown): void {
    this.results.push(value);
  }

  pushMany(values: unknown[]): void {
    this.results.push(...values);
  }

  next<T = unknown>(fallback: T = [] as unknown as T): T {
    if (this.results.length === 0) return fallback;
    return this.results.shift() as T;
  }

  reset(): void {
    this.results = [];
  }

  remaining(): number {
    return this.results.length;
  }
}

/**
 * Build a Proxy that satisfies "drizzle table" usage in route code. We don't
 * inspect column metadata, so any property access just returns a stable
 * placeholder identifier — which is enough for `eq()`, `and()`, `desc()`,
 * `count()`, and the `sql` template tag because those helpers never execute.
 */
export function tableProxy(name: string): Record<string, unknown> {
  return new Proxy({} as Record<string, unknown>, {
    get(_target, prop) {
      const key = String(prop);
      return { __table: name, __column: key, toString: () => `${name}.${key}` };
    },
  });
}
