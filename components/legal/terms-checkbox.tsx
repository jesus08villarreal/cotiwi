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
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-snug">
      <input
        id={id}
        type="checkbox"
        required
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-primary"
      />
      <span>
        Acepto los{" "}
        <Link
          href="/terminos"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          términos y condiciones
        </Link>
      </span>
    </label>
  )
}
