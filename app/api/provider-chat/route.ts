import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/aws/server";
import { isValidatedProvider } from "@/lib/directory-validation";

// Pilot-only, directory-grounded dry run; no Gemini requests, external site
// crawling, outbound messages, medical recommendations or conversation storage.
export async function POST(request: NextRequest) {
  try {
    const length=Number(request.headers.get("content-length")||"0");
    if(length>20000) return NextResponse.json({error:"Request too large"},{status:413});
    const text=await request.text();
    if(text.length>20000) return NextResponse.json({error:"Request too large"},{status:413});
    const body=JSON.parse(text);
    if(typeof body.providerId!=="string" || !/^[0-9a-f-]{36}$/i.test(body.providerId) || typeof body.message!=="string" || !body.message.trim()) {
      return NextResponse.json({error:"Missing provider or question"},{status:400});
    }
    const db=await createClient();
    const {data:p,error}=await db.from("providers")
      .select("business_name,City,State,phone,website,treatments,service_areas,personalized_bio,is_confirmed_mobile")
      .eq("id",body.providerId).maybeSingle();
    if(error||!p||!isValidatedProvider(p))return NextResponse.json({error:"Provider not found"},{status:404});
    const reply=`AWS pilot test response — no AI or live provider contact was made. The directory lists ${p.business_name} in ${[p.City,p.State].filter(Boolean).join(", ")}. ${p.website?"Published website: "+p.website+". ":""}${p.phone?"Published phone: "+p.phone+". ":""}Confirm services, prices, and availability directly with the provider.`;
    return NextResponse.json({reply,pilot:true});
  }catch{return NextResponse.json({error:"Unable to process test request"},{status:400});}
}
