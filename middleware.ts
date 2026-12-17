import { NextResponse, type NextRequest } from "next/server";
// Edge-compatible Next 16.1 middleware; protected content is independently verified on the server.
export function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  if (/^\/(?:auth|protected|api)(?:\/|$)/.test(request.nextUrl.pathname)) response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
