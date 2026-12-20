import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function PageHeader({
  title,
  description,
  meta,
  actions,
  className,
  descriptionClassName,
  actionsClassName,
}: {
  title: string
  description?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  className?: string
  descriptionClassName?: string
  actionsClassName?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-[22px] leading-[27px] font-bold tracking-[-0.5px] text-foreground sm:text-[30px] sm:leading-tight sm:tracking-[-0.6px]">
          {title}
        </h1>
        {meta && <div className="mt-1.5 sm:hidden">{meta}</div>}
        {description && (
          <p
            className={cn(
              "mt-1.5 max-w-[640px] text-[11.5px] leading-[17px] text-muted-foreground sm:mt-2 sm:text-[14px] sm:leading-[22px]",
              descriptionClassName
            )}
          >
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className={cn("shrink-0 pt-0.5", actionsClassName)}>{actions}</div>
      )}
    </div>
  )
}
