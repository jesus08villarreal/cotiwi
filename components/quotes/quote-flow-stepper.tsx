"use client"

import { QUOTE_FLOW_LABELS, type QuoteFlowStep } from "@/lib/quotes/flow"
import { cn } from "cn"

const STEPS: QuoteFlowStep[] = ["client", "items", "pdf"]

export function QuoteFlowStepper({
  step,
  canOpen,
  onChange,
}: {
  step: QuoteFlowStep
  canOpen: (next: QuoteFlowStep) => boolean
  onChange: (next: QuoteFlowStep) => void
}) {
  return (
    <nav aria-label="Pasos de la cotización" className="flex items-center gap-1">
      {STEPS.map((id, index) => {
        const open = canOpen(id)
        const active = id === step
        const current = STEPS.indexOf(step)
        const done = index < current
        return (
          <span key={id} className="flex min-w-0 flex-1 items-center gap-1">
            {index > 0 ? (
              <span aria-hidden className={cn("h-px flex-1 transition-colors duration-200", done || active ? "bg-primary" : "bg-border")} />
            ) : null}
            <button
              type="button"
              disabled={!open}
              aria-current={active ? "step" : undefined}
              onClick={() => onChange(id)}
              className={cn(
                "min-h-11 shrink-0 whitespace-nowrap rounded-lg px-1 text-base leading-none tracking-tight transition-colors duration-200",
                active ? "font-semibold text-primary" : done ? "font-medium text-primary" : "font-medium text-muted-foreground",
                !open && "opacity-40"
              )}
            >
              {QUOTE_FLOW_LABELS[id]}
            </button>
            {index < STEPS.length - 1 ? (
              <span aria-hidden className={cn("h-px flex-1 transition-colors duration-200", index < current ? "bg-primary" : "bg-border")} />
            ) : null}
          </span>
        )
      })}
    </nav>
  )
}
