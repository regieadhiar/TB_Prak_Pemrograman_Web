import type { ComponentProps } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("font-semibold text-primary underline-offset-2 transition hover:underline", className)}
      {...props}
    />
  )
}
