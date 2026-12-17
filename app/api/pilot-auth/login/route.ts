import { NextRequest, NextResponse } from "next/server";
import { getBackendConfig, PILOT_ORIGIN, SESSION_COOKIE } from "@/lib/aws/config";

export async function POST(request: NextRequest) {
  // Match the fixed pilot origin; never forward credentials to another site.
  if (request.headers.get("origin") !== PILOT_ORIGIN) {
    return NextResponse.json({error:"Invalid request origin"},{status:403});
  }
  try {
    const { email, password } = await request.json();
    if (typeof email !== "string" || email.length > 254 || typeof password !== "string" || password.length > 256 || !email || !password) {
      return NextResponse.json({error:"Email and password required"},{status:400});
    }
    const {url,key} = getBackendConfig();
    const r = await fetch(url + "/auth/sign-in/email",{
      method:"POST", headers:{apikey:key,"Content-Type":"application/json",Origin:PILOT_ORIGIN},
      body:JSON.stringify({email,password}),cache:"no-store",signal:AbortSignal.timeout(10000),
    });
    if (!r.ok) return NextResponse.json({error:"Invalid email or password"},{status:401});
    // Copy only the active Better Auth session cookie, never send the token in JSON.
    const raw = r.headers.getSetCookie().find(cookie =>
      cookie.startsWith(SESSION_COOKIE+"=") &&
      Boolean(cookie.slice(SESSION_COOKIE.length+1).split(";")[0]) &&
      !/;\s*Max-Age=0(?:;|$)/i.test(cookie)
    );
    if (!raw) return NextResponse.json({error:"Unable to create a secure session"},{status:502});
    const value = decodeURIComponent(raw.slice(SESSION_COOKIE.length+1).split(";")[0]);
    const expiry = raw.match(/;\s*Max-Age=(\d+)/i);
    const response = NextResponse.json({ok:true},{headers:{"Cache-Control":"private, no-store"}});
    response.cookies.set(SESSION_COOKIE,value,{httpOnly:true,secure:true,sameSite:"lax",path:"/",...(expiry?{maxAge:Number(expiry[1])}:{})});
    return response;
  } catch {
    return NextResponse.json({error:"Sign-in is temporarily unavailable"},{status:503});
  }
}
