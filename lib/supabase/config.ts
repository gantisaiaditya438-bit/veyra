export function getSupabaseConfig(): {
  url: string;
  anonKey: string;
  missing: string[];
  configured: boolean;
} {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/^["']|["']$/g, "");
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");

  const missing: string[] = [];

  const isPlaceholderUrl =
    !url || url.includes("your-project-ref") || url.includes("<");
  const isPlaceholderKey =
    !anonKey ||
    anonKey.includes("your-supabase-anon-key") ||
    anonKey.includes("<");

  if (isPlaceholderUrl) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  } else {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        missing.push("NEXT_PUBLIC_SUPABASE_URL (must start with https:// or http://)");
      }
    } catch {
      missing.push("NEXT_PUBLIC_SUPABASE_URL (invalid URL format)");
    }
  }

  if (isPlaceholderKey) {
    missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return {
    url,
    anonKey,
    missing,
    configured: missing.length === 0,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().configured;
}

export function getSiteUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
