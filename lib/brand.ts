import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import type { BrandSettings } from "@/lib/quotes/types"
import { parseQuoteTemplate } from "@/lib/quotes/templates"

export const BRAND_BUCKET = "brand-assets"
export const DEFAULT_PRIMARY_COLOR = "#0F766E"

export function businessDisplayName(
  brand: Pick<BrandSettings, "business_name"> | null | undefined,
  profileName?: string | null
): string {
  const fromBrand = brand?.business_name?.trim()
  if (fromBrand) return fromBrand
  const fromProfile = profileName?.trim()
  if (fromProfile) return fromProfile
  return "Mi negocio"
}

export function logoPublicUrl(
  supabase: SupabaseClient<Database>,
  path: string | null | undefined
): string | null {
  if (!path) return null
  const { data } = supabase.storage.from(BRAND_BUCKET).getPublicUrl(path)
  return data.publicUrl || null
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  const letters = parts.map((part) => part[0]?.toUpperCase() ?? "").join("")
  return letters || "C"
}

export function isHexColor(value: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(value)
}

export function mapBrand(
  row: Database["public"]["Tables"]["brand_settings"]["Row"]
): BrandSettings {
  return {
    ...row,
    default_tax_rate: Number(row.default_tax_rate),
    quote_template: parseQuoteTemplate(row.quote_template),
    onboarding_completed_at: row.onboarding_completed_at,
  }
}

export function defaultBrand(userId: string): BrandSettings {
  return {
    user_id: userId,
    business_name: "",
    logo_path: null,
    primary_color: DEFAULT_PRIMARY_COLOR,
    default_tax_rate: 16,
    currency: "MXN",
    quote_template: "classic",
    onboarding_completed_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}
