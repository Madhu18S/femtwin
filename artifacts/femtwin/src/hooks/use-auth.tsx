import { useAuth as useReplitAuth } from "@workspace/replit-auth-web";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";

const provider = import.meta.env.VITE_AUTH_PROVIDER || "replit";

export function useAuth() {
  const hook = provider === "supabase" ? useSupabaseAuth : useReplitAuth;
  return hook();
}
