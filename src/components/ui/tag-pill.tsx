import type { ReactNode } from "react"
import { Badge } from "./badge"
import { cn } from "@/lib/utils"

export function TagPill({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <Badge
      variant="secondary"
      className={cn("h-[26px] rounded-[7px] px-2.5 text-[11px] font-medium", className)}
    >
      {children}
    </Badge>
  )
}
