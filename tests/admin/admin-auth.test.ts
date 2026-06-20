import { describe, expect, it } from "vitest";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
} from "@/lib/admin-auth-constants";
import {
  createAdminSessionCookieValue,
  getAdminAuthConfig,
  getPublicAdminSecretWarnings,
  isAdminPasswordValid,
  verifyAdminSessionCookieValue,
} from "@/lib/admin-auth";

const validEnv = {
  ADMIN_PASSWORD: "phase-8-local-password",
  ADMIN_SESSION_SECRET: "phase-8-session-secret-at-least-32-characters",
};

describe("admin auth utilities", () => {
  it("fails closed when admin env vars are missing", () => {
    const config = getAdminAuthConfig({});

    expect(config.ok).toBe(false);
    expect(config.missing).toEqual(["ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"]);
    expect(isAdminPasswordValid("anything", {})).toBe(false);
    expect(verifyAdminSessionCookieValue("token", {}, Date.UTC(2026, 5, 19))).toEqual(
      expect.objectContaining({ ok: false }),
    );
  });

  it("fails closed for placeholder, whitespace, and weak production admin env values", () => {
    expect(
      getAdminAuthConfig({
        ADMIN_PASSWORD: "change-me-local-only",
        ADMIN_SESSION_SECRET: "replace-with-random-long-secret",
      }),
    ).toEqual(expect.objectContaining({ ok: false }));

    expect(
      getAdminAuthConfig({
        ADMIN_PASSWORD: "   ",
        ADMIN_SESSION_SECRET: "   ",
      }),
    ).toEqual(
      expect.objectContaining({
        ok: false,
        missing: ["ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"],
      }),
    );

    expect(
      getAdminAuthConfig({
        NODE_ENV: "production",
        ADMIN_PASSWORD: "short",
        ADMIN_SESSION_SECRET: "too-short",
      }),
    ).toEqual(expect.objectContaining({ ok: false }));
  });

  it("validates passwords without accepting wrong values", () => {
    expect(isAdminPasswordValid("phase-8-local-password", validEnv)).toBe(true);
    expect(isAdminPasswordValid("wrong-password", validEnv)).toBe(false);
  });

  it("creates a signed session cookie that verifies and does not contain the raw password", () => {
    const now = Date.UTC(2026, 5, 19, 12, 0, 0);
    const token = createAdminSessionCookieValue(validEnv, now);

    expect(token).not.toContain(validEnv.ADMIN_PASSWORD);
    expect(token.split(".")).toHaveLength(2);
    expect(ADMIN_SESSION_COOKIE_NAME).toBe("index_intelligence_admin_session");
    expect(ADMIN_SESSION_MAX_AGE_SECONDS).toBe(8 * 60 * 60);
    expect(verifyAdminSessionCookieValue(token, validEnv, now)).toEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("rejects invalid or expired sessions", () => {
    const now = Date.UTC(2026, 5, 19, 12, 0, 0);
    const token = createAdminSessionCookieValue(validEnv, now);
    const tampered = `${token.slice(0, -3)}abc`;
    const expiredAt = now + ADMIN_SESSION_MAX_AGE_SECONDS * 1000 + 1;

    expect(verifyAdminSessionCookieValue(tampered, validEnv, now)).toEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(verifyAdminSessionCookieValue(token, validEnv, expiredAt)).toEqual(
      expect.objectContaining({ ok: false, reason: "expired" }),
    );
  });

  it("detects accidentally public admin secret env names", () => {
    expect(
      getPublicAdminSecretWarnings({
        NEXT_PUBLIC_ADMIN_PASSWORD: "bad",
        NEXT_PUBLIC_ADMIN_SESSION_SECRET: "bad",
      }),
    ).toEqual([
      "NEXT_PUBLIC_ADMIN_PASSWORD must not be used for admin secrets.",
      "NEXT_PUBLIC_ADMIN_SESSION_SECRET must not be used for admin secrets.",
    ]);
  });
});
