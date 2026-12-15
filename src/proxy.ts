import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/questions/new", "/admin"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected =
    protectedPaths.some((p) => pathname.startsWith(p)) ||
    /^\/questions\/[^/]+\/edit$/.test(pathname);

  if (!isProtected) return NextResponse.next();

  const session = request.cookies.get("session")?.value;
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/questions/new", "/questions/:id/edit", "/admin/:path*"],
};
