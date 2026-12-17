import "server-only";

export const PILOT_ORIGIN = "https://nearbyiv-db-pilot.amplify.app";
export const SESSION_COOKIE = "__Host-amplifygen3.session_token";

export function getBackendConfig() {
  const url = process.env.AMPLIFY_BACKEND_URL?.replace(/\/+$/, "");
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  // This branch may never talk to the old production Supabase project or another backend.
  if (url !== "https://nearbyiv-db-pilot.backend.amplify.app" || !key) {
    throw new Error("The isolated NearByIV Amplify backend is not configured.");
  }
  return { url, key };
}
