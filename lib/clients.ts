import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"

export type Client = {
  id: string
  company_id: string
  user_id: string
  name: string
  company_name: string | null
  email: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

export type ClientDraft = {
  name: string
  company_name?: string | null
  email?: string | null
  phone?: string | null
}

export function mapClient(row: Database["public"]["Tables"]["clients"]["Row"]): Client {
  return {
    id: row.id,
    company_id: row.company_id,
    user_id: row.user_id,
    name: row.name,
    company_name: row.company_name,
    email: row.email,
    phone: row.phone,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export function matchClients(clients: Client[], query: string, limit = 8): Client[] {
  const q = query.trim().toLowerCase()
  if (!q) return clients.slice(0, limit)
  return clients
    .filter((client) => {
      const hay = `${client.name} ${client.company_name ?? ""} ${client.email ?? ""} ${client.phone ?? ""}`.toLowerCase()
      return hay.includes(q)
    })
    .slice(0, limit)
}

export function findClientByName(clients: Client[], name: string): Client | null {
  const n = name.trim().toLowerCase()
  if (!n) return null
  return clients.find((client) => client.name.trim().toLowerCase() === n) ?? null
}

function cleanDraft(input: ClientDraft): { name: string; company_name: string | null; email: string | null; phone: string | null } {
  const name = input.name.trim()
  if (!name) throw new Error("Escribe el nombre del cliente")
  return {
    name,
    company_name: input.company_name?.trim() || null,
    email: input.email?.trim() || null,
    phone: input.phone?.trim() || null,
  }
}

export async function listClients(
  supabase: SupabaseClient<Database>,
  companyId: string
): Promise<Client[]> {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("company_id", companyId)
    .order("name", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapClient)
}

export async function getClient(
  supabase: SupabaseClient<Database>,
  id: string
): Promise<Client | null> {
  const { data, error } = await supabase.from("clients").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapClient(data) : null
}

export function clientToQuotePatch(client: Client): {
  client_id: string
  client_name: string
  client_email: string
  client_company: string | null
} {
  return {
    client_id: client.id,
    client_name: client.name,
    client_email: client.email ?? "",
    client_company: client.company_name,
  }
}

export async function createClient(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId: string,
  input: ClientDraft
): Promise<Client> {
  const row = cleanDraft(input)
  const { data, error } = await supabase
    .from("clients")
    .insert({
      user_id: userId,
      company_id: companyId,
      ...row,
    })
    .select()
    .single()
  if (error || !data) throw new Error(error?.message ?? "No se pudo guardar el cliente")
  return mapClient(data)
}

export async function updateClient(
  supabase: SupabaseClient<Database>,
  id: string,
  input: ClientDraft
): Promise<Client> {
  const row = cleanDraft(input)
  const { data, error } = await supabase.from("clients").update(row).eq("id", id).select().single()
  if (error || !data) throw new Error(error?.message ?? "No se pudo actualizar el cliente")
  const client = mapClient(data)
  const patch = clientToQuotePatch(client)
  const { error: quotesError } = await supabase
    .from("quotes")
    .update({
      client_name: patch.client_name,
      client_email: patch.client_email,
      client_company: patch.client_company,
    })
    .eq("client_id", id)
  if (quotesError) throw new Error(quotesError.message)
  return client
}

export async function deleteClient(supabase: SupabaseClient<Database>, id: string): Promise<void> {
  const { error } = await supabase.from("clients").delete().eq("id", id)
  if (error) throw new Error(error.message)
}
