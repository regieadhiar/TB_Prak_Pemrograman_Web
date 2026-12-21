import { Avatar, AvatarFallback } from "./avatar"
import { cn } from "@/lib/utils"

const AVATAR_TONES = [
  "bg-[#ede9fe] text-[#6d28d9]",
  "bg-[#dbeafe] text-[#1d4ed8]",
  "bg-[#fef3c7] text-[#b45309]",
  "bg-[#d1fae5] text-[#047857]",
  "bg-[#eef2ff] text-[#4f46e5]",
  "bg-[#e0e7ff] text-[#3730a3]",
]

const AVATAR_SIZES = {
  "2xs": { size: "2xs", text: "text-[8px]" },
  xs: { size: "xs", text: "text-[8px]" },
  author: { size: "author", text: "text-[8px] sm:text-[11px]" },
  sm: { size: "sm", text: "text-[11px]" },
  md: { size: "md", text: "text-[13px]" },
  lg: { size: "lg", text: "text-[11px]" },
} as const

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function toneFor(name: string) {
  let hash = 0
  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

export function UserAvatar({
  name,
  size = "md",
  className,
}: {
  name: string
  size?: keyof typeof AVATAR_SIZES
  className?: string
}) {
  const config = AVATAR_SIZES[size]
  return (
    <Avatar size={config.size} className={cn("shrink-0", className)}>
      <AvatarFallback className={cn("font-semibold", config.text, toneFor(name))}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
