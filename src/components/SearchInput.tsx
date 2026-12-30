"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type Ref,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";
import { Input } from "@/components/ui";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 350;

export function SearchInput({
  variant,
  inputRef,
}: {
  variant: "desktop" | "mobile";
  inputRef?: Ref<HTMLInputElement>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const isHome = pathname === "/";
  const activeTag = isHome ? searchParams.get("tag") : null;

  const [value, setValue] = useState(urlQuery);
  const [pending, startTransition] = useTransition();
  const committedRef = useRef(urlQuery);
  const selfTargetPathRef = useRef<string | null>(null);
  const prevPathnameRef = useRef(pathname);

  // Ikuti perubahan URL dari luar input (back/forward, tautan tag, reset).
  useEffect(() => {
    if (urlQuery !== committedRef.current) {
      committedRef.current = urlQuery;
      setValue(urlQuery);
    }
  }, [urlQuery]);

  // Batalkan ketikan yang belum terkirim saat pengguna pindah halaman.
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;
    const ownNavigation = selfTargetPathRef.current === pathname;
    selfTargetPathRef.current = null;
    if (ownNavigation) return;
    committedRef.current = urlQuery;
    setValue(urlQuery);
  }, [pathname, urlQuery]);

  const navigate = useCallback(
    (rawQuery: string) => {
      const query = rawQuery.trim();
      if (query === committedRef.current) return;

      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (activeTag) params.set("tag", activeTag);
      const qs = params.toString();
      const href = qs ? `/?${qs}` : "/";

      committedRef.current = query;
      if (!isHome) selfTargetPathRef.current = "/";

      startTransition(() => {
        if (isHome) router.replace(href, { scroll: false });
        else router.push(href);
      });
    },
    [activeTag, isHome, router]
  );

  // Pencarian otomatis dengan debounce.
  useEffect(() => {
    const query = value.trim();
    if (query === committedRef.current) return;

    const timer = setTimeout(() => {
      navigate(value);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [navigate, value]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(value);
  }

  const isDesktop = variant === "desktop";

  return (
    <form
      action="/"
      method="get"
      role="search"
      onSubmit={onSubmit}
      aria-busy={pending || undefined}
      className={cn(
        "relative",
        isDesktop && "hidden w-full max-w-[480px] flex-1 lg:order-none lg:ml-11 lg:block lg:w-[480px]"
      )}
    >
      <Search
        aria-hidden="true"
        strokeWidth={1.6}
        className={cn(
          "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint",
          isDesktop ? "size-4" : "size-[15px]"
        )}
      />
      <Input
        ref={inputRef}
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Cari pertanyaan"
        placeholder="Cari pertanyaan, tag, atau penulis…"
        className={cn(
          isDesktop
            ? "h-10 rounded-[12px] border-border bg-[#f3f4f8] pr-10 pl-10 text-[13px] text-foreground placeholder:text-faint focus:bg-card focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 sm:h-10 sm:rounded-[12px] sm:py-0 sm:pr-10 sm:pl-10 sm:text-[13px]"
            : "h-10 rounded-[10px] border-border bg-[#f3f4f8] pr-9 pl-9 text-[12px] text-foreground placeholder:text-faint focus:bg-card sm:h-10 sm:rounded-[10px] sm:py-0 sm:pr-9 sm:pl-9 sm:text-[12px]"
        )}
      />
      {pending ? (
        <LoaderCircle
          aria-hidden="true"
          strokeWidth={1.8}
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 animate-spin text-primary",
            isDesktop ? "right-3 size-4" : "right-3 size-[15px]"
          )}
        />
      ) : isDesktop ? (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 hidden h-5 min-w-6 -translate-y-1/2 items-center justify-center rounded-[6px] border border-border bg-card px-1 text-[11px] font-medium text-muted-foreground lg:inline-flex"
        >
          /
        </kbd>
      ) : null}
    </form>
  );
}
