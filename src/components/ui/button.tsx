import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-[#4338ca] disabled:bg-accent disabled:text-faint",
        primary:
          "border-transparent bg-primary text-primary-foreground hover:bg-[#4338ca] disabled:bg-accent disabled:text-faint",
        outline:
          "border-border bg-card text-[#374151] hover:border-[#cbd5e1] hover:bg-muted hover:text-foreground disabled:border-divider disabled:bg-muted disabled:text-[#cbd5e1]",
        subtle:
          "border-border bg-card text-[#374151] hover:border-[#cbd5e1] hover:bg-muted hover:text-foreground disabled:border-divider disabled:bg-muted disabled:text-[#cbd5e1]",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-muted",
        ghost:
          "border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground disabled:text-faint",
        destructive:
          "border-danger-border bg-card text-destructive hover:bg-danger-soft disabled:border-divider disabled:bg-muted disabled:text-faint",
        danger:
          "border-danger-border bg-card text-destructive hover:bg-danger-soft disabled:border-divider disabled:bg-muted disabled:text-faint",
        link: "border-transparent bg-transparent text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 text-[13px]",
        md: "h-10 px-4 text-[13px]",
        xs: "h-7 px-2.5 text-[11.5px]",
        sm: "h-[34px] px-3.5 text-[12px]",
        lg: "h-11 px-5 text-[13px]",
        xl: "h-12 w-full px-6 text-[14px]",
        icon: "size-9 p-0",
        "icon-sm": "size-8 p-0",
        "icon-xs": "size-7 p-0",
        "icon-lg": "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
