import { getPilotUser } from "@/lib/aws/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
export const dynamic = "force-dynamic";
export default async function ProtectedLayout({children}:{children:React.ReactNode}) {
  const user=await getPilotUser();
  if(!user) redirect("/auth/login");
  return <main className="min-h-screen flex flex-col items-center"><nav className="w-full flex justify-center border-b h-16"><div className="w-full max-w-5xl flex justify-between items-center p-3 px-5"><Link href="/" className="font-semibold">NearbyIV · AWS pilot</Link><LogoutButton /></div></nav><div className="w-full max-w-5xl p-5">{children}</div></main>;
}
