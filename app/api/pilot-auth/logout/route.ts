import { NextRequest, NextResponse } from "next/server";
import { getBackendConfig, PILOT_ORIGIN, SESSION_COOKIE } from "@/lib/aws/config";

export async function POST(request: NextRequest) {
  if(request.headers.get("origin") !== PILOT_ORIGIN) return NextResponse.json({error:"Invalid request origin"},{status:403});
  const session = request.cookies.get(SESSION_COOKIE)?.value;
  let revoked = true;
  if(session) {
    try {
      const {url,key}=getBackendConfig();
      const r=await fetch(url+"/auth/sign-out",{method:"POST",headers:{apikey:key,Origin:PILOT_ORIGIN,Cookie:SESSION_COOKIE+"="+encodeURIComponent(session),"Content-Type":"application/json"},body:"{}",cache:"no-store",signal:AbortSignal.timeout(10000)});
      revoked=r.ok;
    } catch { revoked=false; }
  }
  // Always end the local browser session; report if remote revocation was unsuccessful.
  const response=NextResponse.json({ok:true,revoked},{headers:{"Cache-Control":"private, no-store"}});
  response.cookies.set(SESSION_COOKIE,"",{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:0});
  return response;
}
