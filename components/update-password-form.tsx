import Link from "next/link";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export function UpdatePasswordForm() {
  return <Card><CardHeader><CardTitle className="text-2xl">Reset your password</CardTitle><CardDescription>Password changes are disabled on the migration pilot.</CardDescription></CardHeader>
    <CardContent><Button asChild className="w-full"><Link href="/auth/login">Back to login</Link></Button></CardContent></Card>;
}
