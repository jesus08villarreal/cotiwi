import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import { cn } from "cn"

/** Marca Cotiwi (Lista B Total). Nunca hereda el hex del cliente. */
export function AppLogo({
  className,
  alt = APP_NAME,
}: {
  className?: string
  alt?: string
}) {
  return (
    <img
      src={APP_LOGO_SRC}
      alt={alt}
      className={cn("object-contain", className)}
    />
  )
}
