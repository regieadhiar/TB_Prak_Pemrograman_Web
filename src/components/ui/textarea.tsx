import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-[170px] w-full rounded-[10px] border border-input bg-field px-3.5 py-3 text-[12px] leading-[19px] text-foreground transition-colors outline-none placeholder:text-faint focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/15 sm:min-h-[206px] sm:px-4 sm:text-[14px] sm:leading-[22px]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
