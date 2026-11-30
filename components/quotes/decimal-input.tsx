"use client"

import { useEffect, useState, type ComponentProps } from "react"
import { Input } from "@/components/ui/input"
import { isDecimalTyping, parseDecimalInput } from "@/lib/quotes/decimal"
import { cn } from "cn"

type Props = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type" | "inputMode"> & {
  value: number
  onCommit: (value: number) => void
  blankWhenZero?: boolean
}

export function DecimalInput({
  value,
  onCommit,
  blankWhenZero = false,
  onBlur,
  onFocus,
  className,
  ref,
  ...props
}: Props) {
  const display = blankWhenZero && value === 0 ? "" : String(value)
  const [text, setText] = useState(display)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setText(blankWhenZero && value === 0 ? "" : String(value))
  }, [value, focused, blankWhenZero])

  return (
    <Input
      {...props}
      ref={ref}
      inputMode="decimal"
      autoComplete="off"
      className={cn("scroll-mt-20 scroll-mb-4", className)}
      value={text}
      onFocus={(event) => {
        setFocused(true)
        event.currentTarget.scrollIntoView({ block: "center", inline: "nearest" })
        onFocus?.(event)
      }}
      onChange={(event) => {
        const next = event.target.value
        if (!isDecimalTyping(next)) return
        const normalized = next.replace(/,/g, ".")
        setText(normalized)
        const parsed = parseDecimalInput(normalized)
        if (parsed !== null) onCommit(parsed)
      }}
      onBlur={(event) => {
        setFocused(false)
        const parsed = parseDecimalInput(text)
        const n = parsed ?? 0
        onCommit(n)
        setText(blankWhenZero && n === 0 ? "" : String(n))
        onBlur?.(event)
      }}
    />
  )
}
