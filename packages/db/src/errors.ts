import type { PostgrestError } from "@supabase/supabase-js";

/** Thrown by the query helpers when Supabase returns an error. */
export class DbError extends Error {
  readonly code: string;
  readonly details: string;

  constructor(error: PostgrestError) {
    super(error.message);
    this.name = "DbError";
    this.code = error.code;
    this.details = error.details;
  }
}

/** Unwraps a Supabase response: returns the data or throws a DbError. */
export function unwrap<T>(result: { data: T | null; error: PostgrestError | null }): T {
  if (result.error) throw new DbError(result.error);
  return result.data as T;
}
