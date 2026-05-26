import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE } from "@/lib/auth/session";

const protectedPrefixes = ["/admin", "/empresa", "/api/admin", "/api/company"];
const publicApiPrefixes = ["/api/auth"];

function secret() {
  const value = process.env.NEXTAUTH_SECRET ?? "development-only-secret";
  return new TextEncoder().encode(value);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  const isPublicApi = publicApiPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (!isProtected || isPublicApi) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  try {
    const verified = await jwtVerify(token, secret());
    const role = verified.payload.role as string | undefined;

    if (pathname.startsWith("/admin") && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/empresa", request.url));
    }

    if (pathname.startsWith("/empresa") && !role) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }
}

export const config = {
  matcher: ["/admin/:path*", "/empresa/:path*", "/api/admin/:path*", "/api/company/:path*"],
};
