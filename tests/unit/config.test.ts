import { afterEach, describe, expect, it, vi } from "vitest";
import { supabaseConfig } from "../../src/lib/supabase/config";

afterEach(() => vi.unstubAllEnvs());

describe("local Supabase configuration", () => {
  it("allows the standalone preview without credentials", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(supabaseConfig()).toBeNull();
  });

  it("accepts a local API URL and publishable key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "local-test-key");
    expect(supabaseConfig()).toEqual({ url: "http://127.0.0.1:54321", key: "local-test-key" });
  });

  it.each(["", "invalid", "https://example.invalid", "http://127.0.0.1:54321/other"])(
    "rejects incomplete or nonlocal config with URL %s",
    (url) => {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "local-test-key");
      expect(supabaseConfig).toThrow("Configure a loopback Supabase URL");
    },
  );
});
