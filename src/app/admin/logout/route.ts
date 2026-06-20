import { NextResponse } from "next/server";
import {
  getExpiredAdminSessionCookieOptions,
} from "@/lib/admin-auth";
import { ADMIN_LOGIN_PATH, ADMIN_SESSION_COOKIE_NAME } from "@/lib/admin-auth-constants";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const response = NextResponse.redirect(new URL(ADMIN_LOGIN_PATH, request.url));
  response.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    "",
    getExpiredAdminSessionCookieOptions(),
  );

  return response;
}
