"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { isHexColor } from "@/lib/brand"
import { cn } from "cn"

const PRESETS = ["#0F766E", "#0F172A", "#BE123C", "#C2410C", "#1D4ED8", "#7C3AED"]

type Props = {
  value: string
  onChange: (value: string) => void
}

export function ColorPicker({ value, onChange }: Props) {
  const current = isHexColor(value) ? value : "#0F766E"

  return (
    <div className="space-y-2">
      <Label htmlFor="primary_color">Color</Label>
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={`Color ${preset}`}
            aria-pressed={current.toUpperCase() === preset}
            className={cn(
              "size-11 shrink-0 rounded-full ring-2 ring-offset-2 transition-transform active:scale-95",
              current.toUpperCase() === preset ? "ring-teal-800" : "ring-transparent"
            )}
            style={{ backgroundColor: preset }}
            onClick={() => onChange(preset)}
          />
        ))}
        <label className="relative size-11 shrink-0 overflow-hidden rounded-full ring-1 ring-foreground/15">
          <span className="sr-only">Elegir color</span>
          <input
            type="color"
            aria-label="Color de marca"
            className="absolute inset-0 size-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer border-0 p-0"
            value={current}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
          />
        </label>
      </div>
      <Input
        id="primary_color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="#0F766E"
        className="font-mono uppercase"
        inputMode="text"
        autoCapitalize="characters"
      />
    </div>
  )
}
