import { NextResponse, type NextRequest } from "next/server";
// Next 16.5 native Amplify proxy; protected content is independently verified on the server.
export function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  if (/^\/(?:auth|protected|api)(?:\/|$)/.test(request.nextUrl.pathname)) response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
