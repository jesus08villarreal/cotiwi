import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"

export async function acceptTerms(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ terms_accepted_at: new Date().toISOString() })
    .eq("id", userId)
    .is("terms_accepted_at", null)
  if (error) throw new Error(error.message)
}
