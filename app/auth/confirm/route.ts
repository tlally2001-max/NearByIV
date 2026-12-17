import { redirect } from "next/navigation";
export function GET() { redirect("/auth/error?error=Email%20verification%20is%20disabled%20on%20the%20AWS%20pilot"); }
