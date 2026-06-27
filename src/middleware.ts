import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const roleRedirect: Record<string, string> = {
  SUPER_ADMIN: "/super-admin",
  ADMIN_RM: "/admin-rm",
  SUPERVISOR_PRODUKSI: "/supervisor-produksi",
  ADMIN_FG: "/admin-fg",
  MANAGER: "/manager",
};

const roleRoutes: Record<string, string> = {
  SUPER_ADMIN: "/super-admin",
  ADMIN_RM: "/admin-rm",
  SUPERVISOR_PRODUKSI: "/supervisor-produksi",
  ADMIN_FG: "/admin-fg",
  MANAGER: "/manager",
};

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = (session?.user as any)?.role as string;

  // Belum login → redirect ke login
  if (!session && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Sudah login → jangan bisa akses /login lagi
  if (session && pathname === "/login") {
    const destination = roleRedirect[role] || "/login";
    return NextResponse.redirect(new URL(destination, req.url));
  }

  // Akses root → redirect ke dashboard sesuai role
  if (session && pathname === "/") {
    const destination = roleRedirect[role] || "/login";
    return NextResponse.redirect(new URL(destination, req.url));
  }

  // Proteksi akses route role lain
  if (session) {
    const allowedPrefix = roleRoutes[role];
    const isDashboardPath = Object.values(roleRoutes).some((r) =>
      pathname.startsWith(r)
    );

    if (isDashboardPath && allowedPrefix && !pathname.startsWith(allowedPrefix)) {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};