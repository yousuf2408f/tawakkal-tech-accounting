import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = [
  "/dashboard",
  "/inventory",
  "/sales",
  "/purchases",
  "/customers",
  "/reports",
  "/settings",
  "/suppliers",
  "/expenses",
  "/accounting",
  "/cash-bank",
  "/warranty",
  "/repairs",
  "/notifications",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = pathname === "/" || protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  if (!isProtected) return NextResponse.next();

  const hasSessionCookie =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token") ||
    request.cookies.has("next-auth.session-token") ||
    request.cookies.has("__Secure-next-auth.session-token");

  if (!hasSessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/inventory/:path*",
    "/sales/:path*",
    "/purchases/:path*",
    "/customers/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/suppliers/:path*",
    "/expenses/:path*",
    "/accounting/:path*",
    "/cash-bank/:path*",
    "/warranty/:path*",
    "/repairs/:path*",
    "/notifications/:path*",
  ],
};
