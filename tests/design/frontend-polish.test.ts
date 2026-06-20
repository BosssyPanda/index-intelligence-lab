import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = process.cwd();

function walkFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    const stat = statSync(path);

    return stat.isDirectory() ? walkFiles(path) : [path];
  });
}

describe("frontend polish design system", () => {
  it("defines the institutional token layer without the old dark cyan palette", () => {
    const tokens = readFileSync(join(repoRoot, "src/styles/tokens.css"), "utf8");
    const globals = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");

    expect(globals).toContain('@import "../styles/tokens.css"');
    expect(tokens).toContain("--background: #f7f4ee");
    expect(tokens).toContain("--accent: #214d6f");
    expect(tokens).not.toMatch(/#080b10|#67e8d2|purple|violet/i);
    expect(globals).not.toContain("radial-gradient");
  });

  it("does not reintroduce the legacy template warning and card treatments", () => {
    const sourceFiles = [
      ...walkFiles(join(repoRoot, "src/app")),
      ...walkFiles(join(repoRoot, "src/components")),
    ].filter((file) => file.endsWith(".tsx") || file.endsWith(".ts"));

    for (const file of sourceFiles) {
      const contents = readFileSync(file, "utf8");

      expect(contents, file).not.toContain("bg-warning/10");
      expect(contents, file).not.toContain(
        "rounded-lg border border-border bg-surface",
      );
      expect(contents, file).not.toMatch(/tracking-\[0\.(2|24)em\]/);
    }
  });

  it("keeps motion isolated and reduced-motion-aware", () => {
    const motionReveal = readFileSync(
      join(repoRoot, "src/components/motion/motion-reveal.tsx"),
      "utf8",
    );

    expect(motionReveal).toContain('"use client"');
    expect(motionReveal).toContain("useReducedMotion");
    expect(motionReveal).toContain("supportsViewport");
    expect(motionReveal).toContain("viewport={supportsViewport");
  });

  it("does not import Prisma or server-only database modules into client components", () => {
    const clientFiles = walkFiles(join(repoRoot, "src")).filter((file) => {
      if (!file.endsWith(".tsx") && !file.endsWith(".ts")) {
        return false;
      }

      return readFileSync(file, "utf8").startsWith('"use client"');
    });

    for (const file of clientFiles) {
      const contents = readFileSync(file, "utf8");

      expect(contents, file).not.toMatch(/@prisma\/client|@\/lib\/db|@\/lib\/admin-auth|@\/lib\/admin-status/);
    }
  });
});
