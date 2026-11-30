import { READ_LIST_SYSTEM_PROMPT, READ_LIST_USER_PREFIX } from "@/lib/ai/prompt"
import {
  formatCatalogForPrompt,
  type CatalogProductInput,
  type ModelSuggestLine,
} from "@/lib/ai/match-catalog"
import { parseVisionPayload } from "@/lib/ai/parse-model-items"

export const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions"
export const OPENROUTER_VISION_MODEL = "openai/gpt-4o-mini"
export const OPENROUTER_SECRET_NAME = "OPENROUTER_API_KEY"

export function getOpenRouterKey(): string | null {
  const key = process.env.OPENROUTER_API_KEY?.trim()
  return key ? key : null
}

function userPrompt(products: CatalogProductInput[]): string {
  return `${READ_LIST_USER_PREFIX}\n\nCatálogo del negocio:\n${formatCatalogForPrompt(products)}`
}

export async function readListWithOpenRouter(
  imageUrl: string,
  products: CatalogProductInput[]
): Promise<{ lines: ModelSuggestLine[]; transcript: string }> {
  const key = getOpenRouterKey()
  if (!key) throw new Error("missing_key")

  const response = await fetch(OPENROUTER_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://cotiwi.vercel.app",
      "X-Title": "Cotiwi",
    },
    body: JSON.stringify({
      model: OPENROUTER_VISION_MODEL,
      max_tokens: 1024,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: READ_LIST_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: userPrompt(products) },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        },
      ],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  return parseVisionPayload(json.choices?.[0]?.message?.content)
}
