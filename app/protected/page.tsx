import { getPilotUser } from "@/lib/aws/server";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function ProtectedPage() {
  const user=await getPilotUser();
  if(!user) redirect("/auth/login");
  return <section className="space-y-4"><h1 className="text-2xl font-bold">Your account</h1><p>Signed in to the isolated AWS migration pilot.</p><p className="text-sm">Email: {user.email}</p><p>No production account or provider records were modified.</p></section>;
}
