"use client"

import Link from "next/link"

export function TermsCheckbox({
  checked,
  onChange,
  id = "acepto-terminos",
}: {
  checked: boolean
  onChange: (value: boolean) => void
  id?: string
}) {
  return (
    <div className="relative z-20 flex pointer-events-auto items-start gap-3">
      <label
        htmlFor={id}
        className="relative z-20 flex size-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center"
      >
        <input
          id={id}
          type="checkbox"
          required
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="size-6 shrink-0 cursor-pointer accent-primary"
        />
      </label>
      <p className="min-h-11 pt-2.5 text-base leading-snug">
        <label htmlFor={id} className="cursor-pointer touch-manipulation">
          Acepto los{" "}
        </label>
        <Link
          href="/terminos"
          target="_blank"
          rel="noreferrer"
          className="relative z-30 font-medium text-primary underline underline-offset-4"
        >
          términos y condiciones
        </Link>
      </p>
    </div>
  )
}
