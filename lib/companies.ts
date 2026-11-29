import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import { DEFAULT_PRIMARY_COLOR, mapBrand } from "@/lib/brand"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { BrandSettings, Company, QuoteTemplateId } from "@/lib/quotes/types"

export type CompanyDraft = {
  name: string
  primaryColor?: string
  logoPath?: string | null
  template?: QuoteTemplateId
  taxRate?: number
}

export function mapCompany(row: Database["public"]["Tables"]["companies"]["Row"]): Company {
  return row
}

export async function listCompanies(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<Company[]> {
  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapCompany)
}

export async function getBrandForCompany(
  supabase: SupabaseClient<Database>,
  companyId: string
): Promise<BrandSettings | null> {
  const { data, error } = await supabase
    .from("brand_settings")
    .select("*")
    .eq("company_id", companyId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapBrand(data) : null
}

export async function getActiveCompanyId(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<string | null> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_company_id")
    .eq("id", userId)
    .maybeSingle()
  if (profile?.active_company_id) return profile.active_company_id
  const companies = await listCompanies(supabase, userId)
  return companies[0]?.id ?? null
}

export async function setActiveCompany(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId: string | null
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ active_company_id: companyId })
    .eq("id", userId)
  if (error) throw new Error(error.message)
}

export async function createCompany(
  supabase: SupabaseClient<Database>,
  userId: string,
  draft: CompanyDraft
): Promise<{ company: Company; brand: BrandSettings }> {
  const name = draft.name.trim()
  const { data: companyRow, error: companyError } = await supabase
    .from("companies")
    .insert({ user_id: userId, name })
    .select()
    .single()
  if (companyError || !companyRow) {
    throw new Error(companyError?.message ?? "No se pudo crear el negocio")
  }

  const color = draft.primaryColor || DEFAULT_PRIMARY_COLOR
  const template = parseQuoteTemplate(draft.template)
  const tax = draft.taxRate ?? 16

  const { data: brandRow, error: brandError } = await supabase
    .from("brand_settings")
    .insert({
      company_id: companyRow.id,
      user_id: userId,
      business_name: name,
      primary_color: color,
      logo_path: draft.logoPath ?? null,
      quote_template: template,
      default_tax_rate: tax,
      currency: "MXN",
    })
    .select()
    .single()

  if (brandError || !brandRow) {
    await supabase.from("companies").delete().eq("id", companyRow.id)
    throw new Error(brandError?.message ?? "No se pudo guardar la marca")
  }

  const { error: counterError } = await supabase
    .from("quote_counters")
    .insert({ company_id: companyRow.id, last_number: 0 })
  if (counterError) {
    await supabase.from("companies").delete().eq("id", companyRow.id)
    throw new Error(counterError.message)
  }
  await setActiveCompany(supabase, userId, companyRow.id)

  return { company: mapCompany(companyRow), brand: mapBrand(brandRow) }
}

export async function listCompaniesWithBrand(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<{ company: Company; brand: BrandSettings | null }[]> {
  const companies = await listCompanies(supabase, userId)
  const { data, error } = await supabase
    .from("brand_settings")
    .select("*")
    .eq("user_id", userId)
  if (error) throw new Error(error.message)
  const brands = new Map((data ?? []).map((row) => [row.company_id, mapBrand(row)]))
  return companies.map((company) => ({
    company,
    brand: brands.get(company.id) ?? null,
  }))
}

export async function deleteCompany(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId: string
): Promise<void> {
  const companies = await listCompanies(supabase, userId)
  const remaining = companies.filter((company) => company.id !== companyId)
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_company_id")
    .eq("id", userId)
    .maybeSingle()
  if (profile?.active_company_id === companyId) {
    await setActiveCompany(supabase, userId, remaining[0]?.id ?? null)
  }
  const { error } = await supabase
    .from("companies")
    .delete()
    .eq("id", companyId)
    .eq("user_id", userId)
  if (error) throw new Error(error.message)
}

export async function saveCompanyBrand(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId: string,
  input: {
    name: string
    primaryColor: string
    logoPath: string | null
    template: QuoteTemplateId
    taxRate: number
  }
): Promise<void> {
  const name = input.name.trim()
  const { error: companyError } = await supabase
    .from("companies")
    .update({ name })
    .eq("id", companyId)
    .eq("user_id", userId)
  if (companyError) throw new Error(companyError.message)

  const { error: brandError } = await supabase
    .from("brand_settings")
    .update({
      business_name: name,
      primary_color: input.primaryColor,
      logo_path: input.logoPath,
      quote_template: input.template,
      default_tax_rate: input.taxRate,
    })
    .eq("company_id", companyId)
    .eq("user_id", userId)
  if (brandError) throw new Error(brandError.message)
}
