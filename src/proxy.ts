import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isAuthPage =
    req.nextUrl.pathname.startsWith("/giris") ||
    req.nextUrl.pathname.startsWith("/kayit");

  if (isAuthPage) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/panel", req.nextUrl));
    }
    return NextResponse.next();
  }

  if (!isLoggedIn && req.nextUrl.pathname !== "/") {
    return NextResponse.redirect(new URL("/giris", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
