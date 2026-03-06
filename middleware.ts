import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
  });

  const isAuthenticated = Boolean(token?.sub);
  const role = token?.role as string | undefined;

  const { pathname, search } = req.nextUrl;
  const isLoginPage = pathname === "/login";
  const isAdminRoute = pathname.startsWith("/admin");
  const isStudentRoute = pathname.startsWith("/app");

  if (!isAuthenticated && (isAdminRoute || isStudentRoute)) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoginPage && isAuthenticated) {
    const redirectTo = role === "ADMIN" ? "/admin" : "/app";
    return NextResponse.redirect(new URL(redirectTo, req.nextUrl.origin));
  }

  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/app?state=403", req.nextUrl.origin));
  }

  if (isStudentRoute && role === "ADMIN") {
    return NextResponse.redirect(new URL("/admin", req.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/app/:path*", "/admin/:path*"],
};
