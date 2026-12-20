import Link from "next/link"
import { cn } from "@/lib/utils"

type BrandVariant = "nav" | "auth"

export function Brand({
  light = false,
  variant = "nav",
  className,
}: {
  light?: boolean
  variant?: BrandVariant
  className?: string
}) {
  const isAuth = variant === "auth"
  return (
    <Link href="/" className={cn("inline-flex shrink-0 items-center gap-2.5 lg:gap-3", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center font-bold",
          isAuth
            ? "size-8 rounded-[9px] text-[17px] lg:size-9 lg:rounded-[10px] lg:text-[19px]"
            : "size-7 rounded-[8px] text-[15px] lg:size-[34px] lg:rounded-[10px] lg:text-[18px]",
          light ? "bg-white text-[#3730a3]" : "bg-primary text-white"
        )}
      >
        F
      </span>
      <span
        className={cn(
          "tracking-[-0.2px]",
          isAuth
            ? "text-[15px] font-bold lg:text-[17px] lg:font-semibold"
            : "text-[14px] font-bold lg:text-[16px]",
          light ? "text-white" : "text-foreground"
        )}
      >
        Forum Kuliah
      </span>
    </Link>
  )
}
