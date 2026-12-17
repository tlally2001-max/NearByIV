import { NextResponse } from "next/server";
// The isolated migration copy has no outbound messaging credentials or inbound webhook forwarding.
export function POST() { return NextResponse.json({pilot:true,error:"Live integration is disabled in the migration pilot"},{status:503}); }
export function GET() { return NextResponse.json({pilot:true,error:"Live integration is disabled in the migration pilot"},{status:503}); }
