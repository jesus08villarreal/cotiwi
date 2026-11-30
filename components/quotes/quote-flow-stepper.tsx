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
        return (
          <span key={id} className="flex min-w-0 flex-1 items-center gap-1">
            {index > 0 ? (
              <span aria-hidden className="h-px flex-1 bg-border" />
            ) : null}
            <button
              type="button"
              disabled={!open}
              aria-current={active ? "step" : undefined}
              onClick={() => onChange(id)}
              className={cn(
                "min-h-11 shrink-0 whitespace-nowrap rounded-lg px-1 text-base leading-none tracking-tight transition-colors",
                active ? "font-semibold text-primary" : "font-medium text-muted-foreground",
                !open && "opacity-40"
              )}
            >
              {QUOTE_FLOW_LABELS[id]}
            </button>
            {index < STEPS.length - 1 ? (
              <span aria-hidden className="h-px flex-1 bg-border" />
            ) : null}
          </span>
        )
      })}
    </nav>
  )
}
