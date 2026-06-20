const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_SESSION_COOKIE_NAME = "index_intelligence_admin_session";
const PLACEHOLDER_SESSION_SECRET = "replace-with-random-long-secret";

const publicAdminPaths = new Set([
  "/admin/login",
  "/admin/logout",
  "/api/admin/auth/login",
]);

function isPublicAdminPath(pathname: string) {
  return publicAdminPaths.has(pathname);
}

function getCookie(request: Request, cookieName: string) {
  const cookieHeader = request.headers.get("cookie") ?? "";

  for (const part of cookieHeader.split(";")) {
    const [name, ...valueParts] = part.trim().split("=");

    if (name === cookieName) {
      return valueParts.join("=");
    }
  }

  return null;
}

function base64UrlToText(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );

  return atob(padded);
}

function arrayBufferToBase64Url(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }

  return difference === 0;
}

async function signPayload(payload: string, secret: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));

  return arrayBufferToBase64Url(signature);
}

async function hasValidAdminSession(request: Request) {
  const token = getCookie(request, ADMIN_SESSION_COOKIE_NAME);
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim();

  if (!token || !sessionSecret || sessionSecret === PLACEHOLDER_SESSION_SECRET) {
    return false;
  }

  const [encodedPayload, signature, extra] = token.split(".");

  if (!encodedPayload || !signature || extra !== undefined) {
    return false;
  }

  const expectedSignature = await signPayload(encodedPayload, sessionSecret);

  if (!constantTimeEqual(signature, expectedSignature)) {
    return false;
  }

  try {
    const payload = JSON.parse(base64UrlToText(encodedPayload)) as {
      iat?: unknown;
      exp?: unknown;
    };

    return (
      typeof payload.iat === "number" &&
      typeof payload.exp === "number" &&
      payload.exp > payload.iat &&
      payload.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function redirectToAdminLogin(request: Request, url: URL) {
  const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
  loginUrl.searchParams.set("next", `${url.pathname}${url.search}`);

  return Response.redirect(loginUrl);
}

export async function proxy(request: Request) {
  const url = new URL(request.url);
  const { pathname } = url;

  if (isPublicAdminPath(pathname)) {
    return undefined;
  }

  if (await hasValidAdminSession(request)) {
    return undefined;
  }

  if (pathname.startsWith("/api/admin")) {
    return Response.json(
      {
        ok: false,
        error: "Unauthorized",
        errors: ["Unauthorized"],
        warnings: [],
      },
      { status: 401 },
    );
  }

  return redirectToAdminLogin(request, url);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin", "/api/admin/:path*"],
};
