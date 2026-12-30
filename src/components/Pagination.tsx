import Link from "next/link";
import { buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";

function pageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const items: (number | "ellipsis")[] = [1];
  if (current > 3) items.push("ellipsis");
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p += 1) items.push(p);
  if (current < total - 2) items.push("ellipsis");
  items.push(total);
  return items;
}

function pageButtonClass(active = false) {
  return cn(
    buttonVariants({ variant: active ? "default" : "outline", size: "icon" }),
    "size-9 rounded-[10px] px-0 text-[13px]",
    active
      ? "border-foreground bg-foreground font-semibold text-white hover:border-foreground hover:bg-foreground/90"
      : "font-medium text-[#475569] hover:border-brand-border hover:bg-card hover:text-primary"
  );
}

const PAGE_DISABLED = "pointer-events-none border-border bg-card text-slate-300";

export function Pagination({
  page,
  pages,
  total,
  pageSize,
  buildHref,
  itemLabel = "pertanyaan",
}: {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  buildHref: (page: number) => string;
  itemLabel?: string;
}) {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const items = pageItems(page, pages);

  return (
    <>
      <nav
        aria-label="Paginasi"
        className={cn(
          "mt-4 flex flex-wrap items-center gap-3 text-[11px] font-medium text-muted-foreground sm:hidden",
          pages <= 1 && "hidden"
        )}
      >
        {page > 1 && (
          <Link href={buildHref(page - 1)} aria-label="Halaman sebelumnya" className="text-[#475569]">
            ‹
          </Link>
        )}
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${index}`} aria-hidden="true">
              …
            </span>
          ) : (
            <Link
              key={item}
              href={buildHref(item)}
              aria-current={item === page ? "page" : undefined}
              className={item === page ? "font-semibold text-foreground" : "text-[#475569]"}
            >
              {item}
            </Link>
          )
        )}
        {page < pages && (
          <Link href={buildHref(page + 1)} aria-label="Halaman berikutnya" className="text-[#475569]">
            ›
          </Link>
        )}
      </nav>

      <div className="mt-6 hidden flex-col-reverse gap-4 sm:flex sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-muted-foreground">
          Menampilkan {start}–{end} dari {total} {itemLabel}
        </p>
        <nav aria-label="Paginasi" className="flex items-center gap-1.5">
          {page > 1 ? (
            <Link href={buildHref(page - 1)} aria-label="Halaman sebelumnya" className={pageButtonClass()}>
              ‹
            </Link>
          ) : (
            <span aria-hidden="true" className={cn(pageButtonClass(), PAGE_DISABLED)}>
              ‹
            </span>
          )}

          {items.map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="px-1 text-[13px] text-muted-foreground">
                …
              </span>
            ) : (
              <Link
                key={item}
                href={buildHref(item)}
                aria-current={item === page ? "page" : undefined}
                className={pageButtonClass(item === page)}
              >
                {item}
              </Link>
            )
          )}

          {page < pages ? (
            <Link href={buildHref(page + 1)} aria-label="Halaman berikutnya" className={pageButtonClass()}>
              ›
            </Link>
          ) : (
            <span aria-hidden="true" className={cn(pageButtonClass(), PAGE_DISABLED)}>
              ›
            </span>
          )}
        </nav>
      </div>
    </>
  );
}
