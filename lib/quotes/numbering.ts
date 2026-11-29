import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"

export async function nextQuoteNumber(
  supabase: SupabaseClient<Database>,
  companyId: string
): Promise<string> {
  const { data, error } = await supabase.rpc("next_quote_number", {
    p_company_id: companyId,
  })

  if (error || !data) {
    throw new Error(error?.message ?? "No se pudo asignar el número de cotización")
  }

  return data
}
