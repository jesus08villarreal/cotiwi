"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DEFAULT_PRIMARY_COLOR, isHexColor } from "@/lib/brand"
import { cn } from "cn"

const PRESETS = ["#0F766E", "#0F172A", "#BE123C", "#C2410C", "#1D4ED8", "#7C3AED"]

type Props = {
  value: string
  onChange: (value: string) => void
}

function normalizeHex(raw: string): string | null {
  const next = raw.trim().toUpperCase()
  const withHash = next.startsWith("#") ? next : `#${next}`
  return isHexColor(withHash) ? withHash : null
}

export function ColorPicker({ value, onChange }: Props) {
  const current = isHexColor(value) ? value.toUpperCase() : DEFAULT_PRIMARY_COLOR
  const [editing, setEditing] = useState(false)
  const [hexText, setHexText] = useState(current)
  const shown = editing ? hexText : current
  const isCustom = !PRESETS.includes(current)

  function apply(next: string) {
    const hex = normalizeHex(next)
    if (!hex) return
    if (editing) setHexText(hex)
    onChange(hex)
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="primary_color">Color</Label>
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={`Color ${preset}`}
            aria-pressed={current === preset}
            className={cn(
              "size-11 shrink-0 rounded-full ring-2 ring-offset-2 transition-transform active:scale-95",
              current === preset ? "ring-teal-800" : "ring-transparent"
            )}
            style={{ backgroundColor: preset }}
            onClick={() => apply(preset)}
          />
        ))}
        <div className="relative size-11 shrink-0">
          <span
            className={cn(
              "pointer-events-none absolute inset-0 rounded-full ring-2 ring-offset-2",
              isCustom ? "ring-teal-800" : "ring-foreground/15"
            )}
            style={{
              background:
                "conic-gradient(#f43f5e, #f59e0b, #84cc16, #14b8a6, #3b82f6, #8b5cf6, #f43f5e)",
            }}
          />
          <span
            className="pointer-events-none absolute inset-[5px] rounded-full"
            style={{ backgroundColor: current }}
          />
          <input
            type="color"
            aria-label="Color personalizado"
            className="absolute inset-0 z-10 size-11 cursor-pointer opacity-[0.01]"
            value={current}
            onInput={(event) => apply(event.currentTarget.value)}
            onChange={(event) => apply(event.currentTarget.value)}
          />
        </div>
      </div>
      <Input
        id="primary_color"
        value={shown}
        onFocus={() => {
          setEditing(true)
          setHexText(current)
        }}
        onChange={(event) => {
          const next = event.target.value.toUpperCase()
          setHexText(next)
          const hex = normalizeHex(next)
          if (hex) onChange(hex)
        }}
        onBlur={() => setEditing(false)}
        placeholder="#0F766E"
        className="font-mono uppercase"
        inputMode="text"
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  )
}
