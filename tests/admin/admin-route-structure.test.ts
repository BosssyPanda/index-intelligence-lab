import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "../..");

describe("admin route structure", () => {
  it("keeps /admin owned by the protected route group", () => {
    expect(existsSync(path.join(repoRoot, "src/app/admin/page.tsx"))).toBe(false);
    expect(
      existsSync(path.join(repoRoot, "src/app/admin/(protected)/page.tsx")),
    ).toBe(true);
  });
});
