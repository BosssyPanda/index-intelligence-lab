import { describe, expect, it, vi } from "vitest";
import { proxy } from "../../proxy";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
} from "@/lib/admin-auth-constants";
import { createAdminSessionCookieValue } from "@/lib/admin-auth";

const adminEnv = {
  ADMIN_PASSWORD: "phase-8-proxy-password",
  ADMIN_SESSION_SECRET: "phase-8-proxy-session-secret-at-least-32-characters",
};

function adminRequest(path: string, token?: string) {
  return new Request(`http://localhost${path}`, {
    headers: token
      ? {
          cookie: `${ADMIN_SESSION_COOKIE_NAME}=${token}`,
        }
      : undefined,
  });
}

describe("admin proxy route gating", () => {
  it("redirects missing admin page sessions to login with next path", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", adminEnv.ADMIN_SESSION_SECRET);

    const response = await proxy(adminRequest("/admin/snapshots"));

    expect(response).toBeInstanceOf(Response);
    expect(response?.status).toBe(302);
    expect(response?.headers.get("location")).toBe(
      "http://localhost/admin/login?next=%2Fadmin%2Fsnapshots",
    );

    vi.unstubAllEnvs();
  });

  it("returns structured 401 JSON for missing admin API sessions", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", adminEnv.ADMIN_SESSION_SECRET);

    const response = await proxy(adminRequest("/api/admin/snapshots"));

    expect(response?.status).toBe(401);
    await expect(response?.json()).resolves.toEqual({
      ok: false,
      error: "Unauthorized",
      errors: ["Unauthorized"],
      warnings: [],
    });

    vi.unstubAllEnvs();
  });

  it("allows valid signed sessions through proxy", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", adminEnv.ADMIN_SESSION_SECRET);
    const token = createAdminSessionCookieValue(adminEnv);

    await expect(proxy(adminRequest("/admin/snapshots", token))).resolves.toBeUndefined();

    vi.unstubAllEnvs();
  });

  it("rejects tampered and expired signed sessions", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", adminEnv.ADMIN_SESSION_SECRET);
    const validToken = createAdminSessionCookieValue(adminEnv);
    const tamperedToken = `${validToken.slice(0, -3)}abc`;
    const expiredToken = createAdminSessionCookieValue(
      adminEnv,
      Date.now() - (ADMIN_SESSION_MAX_AGE_SECONDS + 1) * 1000,
    );

    const tamperedResponse = await proxy(adminRequest("/api/admin/snapshots", tamperedToken));
    const expiredResponse = await proxy(adminRequest("/api/admin/snapshots", expiredToken));

    expect(tamperedResponse?.status).toBe(401);
    expect(expiredResponse?.status).toBe(401);

    vi.unstubAllEnvs();
  });
});
