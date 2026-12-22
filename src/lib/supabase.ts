import { createClient } from "@supabase/supabase-js";

const FALLBACK_URL = "https://kqktluyctqjbykssnegz.supabase.co";
const FALLBACK_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtxa3RsdXljdHFqYnlrc3NuZWd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3ODgyOTMsImV4cCI6MjExMzM2NDI5M30.cZOHkiRajcne_wFOiU2Cply3BFVMvtu31xm3vEg7Lak";

export function getSupabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    FALLBACK_ANON;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
