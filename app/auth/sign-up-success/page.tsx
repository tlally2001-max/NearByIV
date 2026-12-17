import Link from "next/link";
export default function Page() {
  return <main className="mx-auto max-w-md p-8"><h1 className="text-2xl font-bold">Pilot registration is disabled</h1><p className="mt-3">No account or confirmation email was created.</p><Link href="/auth/login" className="underline mt-4 block">Back to login</Link></main>;
}
