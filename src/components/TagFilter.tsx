import Link from "next/link";
import { buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";

export type FilterTag = {
  id: number;
  name: string;
  slug: string;
};

function chipClass(active: boolean) {
  return cn(
    buttonVariants({ variant: active ? "default" : "outline", size: "sm" }),
    "h-9 shrink-0 rounded-[10px] px-4 text-[12px]",
    active
      ? "border-foreground bg-foreground font-semibold text-white hover:border-foreground hover:bg-foreground/90"
      : "font-medium text-[#475569] hover:border-brand-border hover:bg-card hover:text-primary"
  );
}

export function TagFilter({
  tags,
  activeTag,
  buildHref,
}: {
  tags: FilterTag[];
  activeTag?: string;
  buildHref: (slug?: string) => string;
}) {
  return (
    <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-1">
      <Link
        href={buildHref()}
        aria-current={!activeTag ? "page" : undefined}
        className={chipClass(!activeTag)}
      >
        Semua
      </Link>
      {tags.map((tag) => {
        const active = activeTag === tag.slug;
        return (
          <Link
            key={tag.id}
            href={buildHref(tag.slug)}
            aria-current={active ? "page" : undefined}
            className={chipClass(active)}
          >
            {tag.name}
          </Link>
        );
      })}
    </div>
  );
}
