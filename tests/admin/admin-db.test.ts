import { describe, expect, it } from "vitest";
import { getDatabaseUrl } from "@/lib/db";

describe("admin database configuration", () => {
  it("uses the local SQLite fallback outside production", () => {
    expect(getDatabaseUrl({})).toBe("file:./dev.db");
  });

  it("fails closed without DATABASE_URL in production", () => {
    expect(() => getDatabaseUrl({ NODE_ENV: "production" })).toThrow(
      /DATABASE_URL is required in production/i,
    );
  });

  it("uses configured DATABASE_URL when present", () => {
    expect(
      getDatabaseUrl({
        NODE_ENV: "production",
        DATABASE_URL: "file:./prod-test.db",
      }),
    ).toBe("file:./prod-test.db");
  });
});
