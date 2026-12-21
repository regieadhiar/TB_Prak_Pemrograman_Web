import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "./empty"

export function EmptyState({
  title,
  description,
  action,
  dashed = false,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  dashed?: boolean
  className?: string
}) {
  return (
    <Empty
      className={cn(
        dashed ? "border-dashed bg-transparent py-10" : "border-solid bg-card shadow-card",
        className
      )}
    >
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription className="max-w-[420px]">{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent className="mt-2 w-auto">{action}</EmptyContent>}
    </Empty>
  )
}
