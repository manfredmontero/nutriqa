import type { PostgrestError } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { DbError, unwrap } from "./errors";

const pgError = {
  message: "new row violates row-level security policy",
  code: "42501",
  details: "",
  hint: "",
  name: "PostgrestError",
} as PostgrestError;

describe("unwrap", () => {
  it("returns data when there is no error", () => {
    expect(unwrap({ data: [1, 2], error: null })).toEqual([1, 2]);
  });

  it("throws a DbError carrying the Postgres error code", () => {
    expect(() => unwrap({ data: null, error: pgError })).toThrow(DbError);
    try {
      unwrap({ data: null, error: pgError });
    } catch (e) {
      expect((e as DbError).code).toBe("42501");
      expect((e as DbError).message).toMatch(/row-level security/);
    }
  });
});
