import "server-only";
import { createClient as createAmplifyClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { cookies } from "next/headers";
import { getBackendConfig } from "./config";

export async function createClient() {
  const { url, key } = getBackendConfig();
  // Public directory reads only. No service-role credentials; RLS applies.
  return createAmplifyClient(url, key);
}

export async function getPilotUser() {
  const { url, key } = getBackendConfig();
  const auth = createServerAuth({
    baseUrl: `${url}/auth`,
    publishableKey: key,
    cookies: await cookies(),
  });
  const { data, error } = await auth.getUser();
  if (error) return null;
  return data?.user ?? null;
}
