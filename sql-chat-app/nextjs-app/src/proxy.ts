/**
 * Route-level optimistic access check.
 *
 * /admin redirects unauthenticated users to sign-in. Dashboard routes remain
 * accessible to guests; page/API handlers apply the appropriate data guards.
 */

import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/admin")) {
        // NextAuth and the workspace resolve separate compatible Next.js type
        // copies, so their branded NextRequest declarations differ at compile time.
        const token = await getToken({
            req: req as unknown as Parameters<typeof getToken>[0]["req"],
            secret: process.env.NEXTAUTH_SECRET,
        });
        if (!token) {
            const loginUrl = new URL("/auth/login", req.url);
            loginUrl.searchParams.set("callbackUrl", req.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/dashboard/:path*"],
};
