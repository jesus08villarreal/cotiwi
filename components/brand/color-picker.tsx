"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { isHexColor } from "@/lib/brand"

type Props = {
  value: string
  onChange: (value: string) => void
}

export function ColorPicker({ value, onChange }: Props) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="primary_color">Color primario</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label="Color de marca"
          className="h-8 w-10 cursor-pointer rounded-md border bg-transparent p-0.5"
          value={isHexColor(value) ? value : "#0F766E"}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
        />
        <Input
          id="primary_color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="#0F766E"
          className="max-w-36 font-mono uppercase"
        />
      </div>
    </div>
  )
}
