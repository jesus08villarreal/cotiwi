import type { ReactNode } from "react"
import { cn } from "cn"

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-4 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
      <path
        d="M22 12a10 10 0 0 1-10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function PendingLabel({
  pending,
  children,
}: {
  pending: boolean
  children: ReactNode
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {pending ? <Spinner className="size-3.5" /> : null}
      {children}
    </span>
  )
}

export function PagePending({ label }: { label: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-4">
      <Spinner className="size-8 text-teal-800" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
