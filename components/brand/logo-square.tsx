import { initials } from "@/lib/brand"
import { cn } from "cn"

type Props = {
  src: string | null
  name: string
  color: string
  size?: "sm" | "md" | "lg"
  className?: string
}

const SIZE = {
  sm: "size-7 rounded-md text-[10px]",
  md: "size-12 rounded-xl text-sm",
  lg: "size-16 rounded-2xl text-base",
}

export function LogoSquare({ src, name, color, size = "sm", className }: Props) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-white ring-1 ring-foreground/10",
        SIZE[size],
        className
      )}
      style={src ? undefined : { backgroundColor: color }}
    >
      {src ? (
        <img key={src} src={src} alt="" className="size-full object-contain" />
      ) : (
        <span className="font-semibold text-white">{initials(name)}</span>
      )}
    </span>
  )
}
