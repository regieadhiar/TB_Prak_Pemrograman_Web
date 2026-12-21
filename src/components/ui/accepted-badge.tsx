import { Badge } from "./badge"
import { cn } from "@/lib/utils"

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 10" fill="none" className="size-[10px]">
      <path
        d="M1.5 5.2 4.4 8l6.1-6.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AcceptedBadge({
  className,
  children = "Diterima",
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Badge
      variant="success"
      className={cn("gap-1.5 rounded-[8px] px-3 text-[11px] font-semibold", className)}
    >
      <CheckIcon />
      {children}
    </Badge>
  )
}
