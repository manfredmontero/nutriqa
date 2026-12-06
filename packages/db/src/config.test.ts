import { describe, expect, it } from "vitest";
import { readSupabaseConfig } from "./config";

const validKey = "sb_publishable_abc123";

describe("readSupabaseConfig", () => {
  it("returns the config when url and key are valid", () => {
    expect(readSupabaseConfig({ url: "http://127.0.0.1:54321", publishableKey: validKey })).toEqual(
      { url: "http://127.0.0.1:54321", publishableKey: validKey },
    );
  });

  it("trims whitespace and trailing slashes", () => {
    expect(
      readSupabaseConfig({ url: "  https://abc.supabase.co/ ", publishableKey: ` ${validKey}\n` }),
    ).toEqual({ url: "https://abc.supabase.co", publishableKey: validKey });
  });

  it.each([undefined, "", "   "])("rejects a missing url (%j)", (url) => {
    expect(() => readSupabaseConfig({ url, publishableKey: validKey })).toThrow(/URL is missing/);
  });

  it("rejects a url that does not parse", () => {
    expect(() => readSupabaseConfig({ url: "not a url", publishableKey: validKey })).toThrow(
      /not a valid URL/,
    );
  });

  it("rejects non-http protocols", () => {
    expect(() =>
      readSupabaseConfig({ url: "postgresql://localhost:54322", publishableKey: validKey }),
    ).toThrow(/must start with http/);
  });

  it.each([undefined, ""])("rejects a missing key (%j)", (publishableKey) => {
    expect(() => readSupabaseConfig({ url: "http://127.0.0.1:54321", publishableKey })).toThrow(
      /publishable key is missing/,
    );
  });

  it("refuses a secret key so it can never ship in an app", () => {
    expect(() =>
      readSupabaseConfig({ url: "http://127.0.0.1:54321", publishableKey: "sb_secret_xyz" }),
    ).toThrow(/secret key/);
  });
});
