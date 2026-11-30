import { QUOTE_TEMPLATES } from "@/lib/quotes/templates"
import type { QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"

function Thumb({ id, color }: { id: QuoteTemplateId; color: string }) {
  if (id === "minimal") {
    return (
      <div className="flex h-20 flex-col justify-between rounded-md bg-white p-2 ring-1 ring-slate-200">
        <div className="h-1.5 w-8 rounded-full bg-slate-200" />
        <div className="space-y-1">
          <div className="h-1 w-full bg-slate-100" />
          <div className="h-1 w-4/5 bg-slate-100" />
        </div>
        <div className="ml-auto h-2 w-10 rounded-sm" style={{ backgroundColor: color }} />
      </div>
    )
  }
  if (id === "bold") {
    return (
      <div className="flex h-20 flex-col overflow-hidden rounded-md ring-1 ring-slate-200">
        <div className="h-7" style={{ backgroundColor: color }} />
        <div className="flex-1 space-y-1 bg-white p-2">
          <div className="h-2 w-full" style={{ backgroundColor: color, opacity: 0.85 }} />
          <div className="h-1.5 w-full bg-slate-100" />
          <div className="h-1.5 w-full bg-slate-50" />
        </div>
      </div>
    )
  }
  if (id === "editorial") {
    return (
      <div className="flex h-20 overflow-hidden rounded-md bg-white ring-1 ring-slate-200">
        <div className="w-1.5" style={{ backgroundColor: color }} />
        <div className="flex-1 space-y-1 p-2">
          <div className="h-2 w-16 bg-slate-800" />
          <div className="h-px w-full bg-slate-200" />
          <div className="h-1 w-full bg-slate-100" />
          <div className="h-1 w-3/4 bg-slate-100" />
        </div>
      </div>
    )
  }
  return (
    <div className="flex h-20 flex-col overflow-hidden rounded-md bg-white ring-1 ring-slate-200">
      <div className="h-1.5" style={{ backgroundColor: color }} />
      <div className="flex-1 space-y-1 p-2">
        <div className="flex justify-between">
          <div className="size-4 rounded-sm" style={{ backgroundColor: color }} />
          <div className="h-3 w-8 rounded-sm" style={{ backgroundColor: color, opacity: 0.4 }} />
        </div>
        <div className="h-2 w-full" style={{ backgroundColor: color }} />
        <div className="h-1.5 w-full bg-slate-100" />
      </div>
    </div>
  )
}

export function TemplatePicker({
  value,
  color,
  onChange,
}: {
  value: QuoteTemplateId
  color: string
  onChange: (id: QuoteTemplateId) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {QUOTE_TEMPLATES.map((item) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "min-h-16 rounded-2xl p-3 text-left ring-1 transition-colors active:scale-[0.99]",
              selected
                ? "bg-white shadow-sm ring-2 ring-teal-700"
                : "bg-white ring-foreground/10"
            )}
          >
            <Thumb id={item.id} color={color} />
            <p className="mt-2 text-sm font-medium">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.tagline}</p>
          </button>
        )
      })}
    </div>
  )
}

export function TemplateStrip({
  value,
  color,
  onChange,
}: {
  value: QuoteTemplateId
  color: string
  onChange: (id: QuoteTemplateId) => void
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {QUOTE_TEMPLATES.map((item) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "w-[5.75rem] shrink-0 rounded-xl p-1.5 text-left ring-1 transition-colors",
              selected ? "bg-white shadow-sm ring-2 ring-teal-700" : "bg-white ring-foreground/10"
            )}
          >
            <div className="h-12 overflow-hidden">
              <Thumb id={item.id} color={color} />
            </div>
            <p className="mt-1 truncate text-[11px] font-medium">{item.name}</p>
          </button>
        )
      })}
    </div>
  )
}
