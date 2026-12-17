import Link from "next/link";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export function SignUpForm() {
  return <Card><CardHeader><CardTitle className="text-2xl">Sign up</CardTitle><CardDescription>Account registration is disabled on the AWS migration pilot. Existing production accounts stay where they are.</CardDescription></CardHeader>
    <CardContent><Button asChild className="w-full"><Link href="/auth/login">Back to login</Link></Button></CardContent></Card>;
}
