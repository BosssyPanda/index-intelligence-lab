import { NextResponse } from "next/server";
import {
  createAdminSessionCookieValue,
  getAdminAuthConfig,
  getAdminSessionCookieOptions,
  isAdminPasswordValid,
  normalizeAdminRedirectPath,
} from "@/lib/admin-auth";
import { ADMIN_LOGIN_PATH, ADMIN_SESSION_COOKIE_NAME } from "@/lib/admin-auth-constants";

export const dynamic = "force-dynamic";

function loginRedirect(search: URLSearchParams) {
  const url = new URL(ADMIN_LOGIN_PATH, "http://localhost");
  for (const [key, value] of search) {
    url.searchParams.set(key, value);
  }

  return url.pathname + url.search;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = formData.get("password");
  const next = normalizeAdminRedirectPath(formData.get("next"));
  const authConfig = getAdminAuthConfig();

  if (!authConfig.ok || typeof password !== "string" || !isAdminPasswordValid(password)) {
    const search = new URLSearchParams({ error: "invalid", next });
    return NextResponse.redirect(new URL(loginRedirect(search), request.url), {
      status: 303,
    });
  }

  const response = NextResponse.redirect(new URL(next, request.url), { status: 303 });
  response.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    createAdminSessionCookieValue(),
    getAdminSessionCookieOptions(),
  );

  return response;
}
