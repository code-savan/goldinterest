import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

// The store agent (Kelvin's Hermes) may only list/add/edit products and upload
// product photos, using AGENT_API_KEY as a Bearer token. Nothing else.
const AGENT_ROUTES: Record<string, string[]> = {
  "/api/admin/products": ["GET", "POST", "PUT"],
  "/api/admin/upload": ["POST"],
};

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function isAgent(req: NextRequest, pathname: string): boolean {
  const key = process.env.AGENT_API_KEY || "";
  if (key.length < 32) return false;
  if (!AGENT_ROUTES[pathname]?.includes(req.method)) return false;
  const auth = req.headers.get("authorization") || "";
  return auth.startsWith("Bearer ") && sameSecret(auth.slice(7), key);
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const pass = (agent = false) => {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-pathname", pathname);
    requestHeaders.delete("x-store-agent");
    if (agent) requestHeaders.set("x-store-agent", "1");
    return NextResponse.next({ request: { headers: requestHeaders } });
  };

  if (pathname === "/admin/login" || pathname === "/api/admin/login") return pass();

  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const ok = token ? await verifySessionToken(token) : false;
  if (ok) return pass();

  if (isAgent(req, pathname)) return pass(true);

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
