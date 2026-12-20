import { cn } from "@/lib/utils"

export function VoteBox({
  count,
  className,
}: {
  count: number
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex h-[68px] w-12 shrink-0 flex-col items-center justify-center gap-1.5 rounded-[10px] border border-border bg-muted",
        className
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 12 9" className="size-3 text-[#475569]" fill="currentColor">
        <path d="M6 0l6 9H0z" />
      </svg>
      <span className="text-[14px] leading-none font-bold text-foreground">{count}</span>
    </div>
  )
}
