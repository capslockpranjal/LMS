import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const JWT_COOKIE = "lms_jwt";
const USER_COOKIE = "lms_user";

function getUserFromRequest(request: NextRequest) {
  const raw = request.cookies.get(USER_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw)) as { role?: { name?: string } };
  } catch {
    return null;
  }
}

function roleName(user: { role?: { name?: string } } | null) {
  return user?.role?.name?.toLowerCase() ?? "";
}

function hasAnyRole(user: { role?: { name?: string } } | null, roles: string[]) {
  const name = roleName(user);
  return roles.some((r) => r.toLowerCase() === name);
}

const PUBLIC_PATHS = ["/", "/login", "/register", "/blog", "/courses"];

function isPublicPath(pathname: string) {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/blog/")) return true;
  if (pathname.match(/^\/courses\/[^/]+$/)) return true;
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const jwt = request.cookies.get(JWT_COOKIE)?.value;
  const user = getUserFromRequest(request);

  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    if (jwt && user) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/my-courses")) {
    if (!jwt) return NextResponse.redirect(new URL("/login", request.url));
    if (!hasAnyRole(user, ["Student"])) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (pathname.startsWith("/dashboard")) {
    if (!jwt) return NextResponse.redirect(new URL("/login", request.url));
    if (!hasAnyRole(user, ["Instructor", "Content Manager", "Admin"])) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (pathname.startsWith("/dashboard/blog")) {
      if (!hasAnyRole(user, ["Content Manager", "Admin"])) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    }
  }

  if (pathname.startsWith("/admin")) {
    if (!jwt) return NextResponse.redirect(new URL("/login", request.url));
    if (!hasAnyRole(user, ["Admin"])) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (
    pathname.match(/\/courses\/[^/]+\/lessons\//) ||
    pathname.match(/\/courses\/[^/]+\/quiz\//)
  ) {
    if (!jwt) return NextResponse.redirect(new URL("/login", request.url));
    if (!hasAnyRole(user, ["Student", "Instructor", "Content Manager", "Admin"])) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (!isPublicPath(pathname) && !jwt && !pathname.startsWith("/_next")) {
    // Allow page load; client will show auth errors on API calls
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/my-courses/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
    "/courses/:id/lessons/:path*",
    "/courses/:id/quiz/:path*",
    "/login",
    "/register",
  ],
};
