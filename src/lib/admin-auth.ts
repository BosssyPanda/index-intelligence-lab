import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import {
  ADMIN_HOME_PATH,
  ADMIN_LOGIN_PATH,
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
} from "@/lib/admin-auth-constants";

type AdminEnv = Record<string, string | undefined>;

type AdminSessionPayload = {
  iat: number;
  exp: number;
};

type AdminAuthConfig =
  | {
      ok: true;
      password: string;
      sessionSecret: string;
      missing: [];
    }
  | {
      ok: false;
      missing: string[];
      isProduction: boolean;
      message: string;
    };

const placeholderValues = new Set([
  "change-me-local-only",
  "replace-with-random-long-secret",
]);

function normalizedEnvValue(env: AdminEnv, key: string) {
  const value = env[key];
  return typeof value === "string" ? value.trim() : "";
}

export type AdminSessionVerification =
  | {
      ok: true;
      payload: AdminSessionPayload;
    }
  | {
      ok: false;
      reason:
        | "missing-config"
        | "missing-token"
        | "malformed"
        | "invalid-signature"
        | "invalid-payload"
        | "expired";
    };

function base64UrlEncode(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signPayload(payload: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

function timingSafeEqualString(a: string, b: string) {
  const aHash = crypto.createHash("sha256").update(a).digest();
  const bHash = crypto.createHash("sha256").update(b).digest();

  return crypto.timingSafeEqual(aHash, bHash);
}

export function getPublicAdminSecretWarnings(env: AdminEnv = process.env) {
  const warnings: string[] = [];

  if (env.NEXT_PUBLIC_ADMIN_PASSWORD !== undefined) {
    warnings.push("NEXT_PUBLIC_ADMIN_PASSWORD must not be used for admin secrets.");
  }

  if (env.NEXT_PUBLIC_ADMIN_SESSION_SECRET !== undefined) {
    warnings.push(
      "NEXT_PUBLIC_ADMIN_SESSION_SECRET must not be used for admin secrets.",
    );
  }

  return warnings;
}

export function getAdminAuthConfig(env: AdminEnv = process.env): AdminAuthConfig {
  const password = normalizedEnvValue(env, "ADMIN_PASSWORD");
  const sessionSecret = normalizedEnvValue(env, "ADMIN_SESSION_SECRET");
  const missing = [
    ["ADMIN_PASSWORD", password],
    ["ADMIN_SESSION_SECRET", sessionSecret],
  ]
    .filter(([, value]) => value.length === 0 || placeholderValues.has(value))
    .map(([key]) => key);

  if (env.NODE_ENV === "production") {
    if (password.length > 0 && password.length < 12) {
      missing.push("ADMIN_PASSWORD");
    }

    if (sessionSecret.length > 0 && sessionSecret.length < 32) {
      missing.push("ADMIN_SESSION_SECRET");
    }
  }

  if (missing.length > 0) {
    const uniqueMissing = Array.from(new Set(missing));

    return {
      ok: false,
      missing: uniqueMissing,
      isProduction: env.NODE_ENV === "production",
      message:
        env.NODE_ENV === "production"
          ? "Admin authentication is unavailable."
          : `Set ${uniqueMissing.join(" and ")} in .env.local or .env before using admin tools.`,
    };
  }

  return {
    ok: true,
    password,
    sessionSecret,
    missing: [],
  };
}

export function isAdminPasswordValid(password: string, env: AdminEnv = process.env) {
  const config = getAdminAuthConfig(env);

  if (!config.ok) {
    return false;
  }

  return timingSafeEqualString(password, config.password);
}

export function createAdminSessionCookieValue(
  env: AdminEnv = process.env,
  nowMs = Date.now(),
) {
  const config = getAdminAuthConfig(env);

  if (!config.ok) {
    throw new Error("Admin auth is not configured.");
  }

  const payload: AdminSessionPayload = {
    iat: nowMs,
    exp: nowMs + ADMIN_SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encodedPayload, config.sessionSecret);

  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionCookieValue(
  token: string | null | undefined,
  env: AdminEnv = process.env,
  nowMs = Date.now(),
): AdminSessionVerification {
  const config = getAdminAuthConfig(env);

  if (!config.ok) {
    return { ok: false, reason: "missing-config" };
  }

  if (!token) {
    return { ok: false, reason: "missing-token" };
  }

  const [encodedPayload, signature, extra] = token.split(".");

  if (!encodedPayload || !signature || extra !== undefined) {
    return { ok: false, reason: "malformed" };
  }

  const expectedSignature = signPayload(encodedPayload, config.sessionSecret);

  if (!timingSafeEqualString(signature, expectedSignature)) {
    return { ok: false, reason: "invalid-signature" };
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as AdminSessionPayload;

    if (
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number" ||
      payload.exp <= payload.iat
    ) {
      return { ok: false, reason: "invalid-payload" };
    }

    if (payload.exp <= nowMs) {
      return { ok: false, reason: "expired" };
    }

    return { ok: true, payload };
  } catch {
    return { ok: false, reason: "invalid-payload" };
  }
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  };
}

export function getExpiredAdminSessionCookieOptions() {
  return {
    ...getAdminSessionCookieOptions(),
    maxAge: 0,
  };
}

export function normalizeAdminRedirectPath(value: FormDataEntryValue | string | null) {
  const next = typeof value === "string" ? value : "";

  if (next === "/admin" || next.startsWith("/admin/")) {
    if (next.startsWith("/admin/login") || next.startsWith("/admin/logout")) {
      return ADMIN_HOME_PATH;
    }

    return next;
  }

  return ADMIN_HOME_PATH;
}

function parseCookieHeader(cookieHeader: string | null) {
  const cookiesByName = new Map<string, string>();

  for (const part of cookieHeader?.split(";") ?? []) {
    const [rawName, ...rawValue] = part.trim().split("=");
    const value = rawValue.join("=");

    if (rawName && value) {
      cookiesByName.set(rawName, value);
    }
  }

  return cookiesByName;
}

export async function requireAdminPage(nextPath = ADMIN_HOME_PATH) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const verification = verifyAdminSessionCookieValue(token);

  if (!verification.ok) {
    redirect(
      `${ADMIN_LOGIN_PATH}?next=${encodeURIComponent(normalizeAdminRedirectPath(nextPath))}`,
    );
  }
}

export function requireAdminApi(request: Request) {
  const token = parseCookieHeader(request.headers.get("cookie")).get(
    ADMIN_SESSION_COOKIE_NAME,
  );
  const verification = verifyAdminSessionCookieValue(token);

  if (verification.ok) {
    return null;
  }

  return NextResponse.json(
    {
      ok: false,
      error: "Unauthorized",
      errors: ["Unauthorized"],
      warnings: [],
    },
    { status: 401 },
  );
}
