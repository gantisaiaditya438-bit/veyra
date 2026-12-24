import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createClient() {
  const config = getSupabaseConfig();
  if (!config.configured) {
    throw new Error(
      `Supabase is not configured. Missing in .env.local: ${config.missing.join(", ")}`
    );
  }

  return createBrowserClient(config.url, config.anonKey);
}
