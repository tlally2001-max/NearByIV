import Link from "next/link";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export function ForgotPasswordForm() {
  return <Card><CardHeader><CardTitle className="text-2xl">Reset your password</CardTitle><CardDescription>Password reset emails are disabled on this test site.</CardDescription></CardHeader>
    <CardContent><Button asChild className="w-full"><Link href="/auth/login">Back to login</Link></Button></CardContent></Card>;
}
