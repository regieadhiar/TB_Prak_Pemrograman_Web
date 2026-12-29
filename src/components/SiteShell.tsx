"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, Menu, Plus, X } from "lucide-react";
import { logout } from "@/actions/auth";
import type { SessionUser } from "@/lib/session";
import { Badge, Brand, Button, ButtonLink, UserAvatar } from "@/components/ui";
import { SearchInput } from "@/components/SearchInput";

export function SiteShell({ user, children }: { user: SessionUser | null; children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const navKey = `${pathname}?${searchKey}`;
  const searchRef = useRef<HTMLInputElement>(null);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const menuOpen = menuOpenFor === navKey;
  const setMenuOpen = (open: boolean) => setMenuOpenFor(open ? navKey : null);
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isHome = pathname === "/";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpenFor(null);
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const input = searchRef.current;
      if (!input || input.offsetParent === null) return;
      event.preventDefault();
      input.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (isAuthPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative z-40 border-b border-border bg-card">
        <nav className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-1 px-4 sm:px-6 lg:h-[68px] lg:gap-x-4 lg:px-[100px]">
          {!isHome && (
            <Link
              href="/"
              aria-label="Kembali"
              className="-ml-2 flex size-8 shrink-0 items-center justify-center rounded-[8px] text-foreground transition hover:bg-muted lg:hidden"
            >
              <ChevronLeft aria-hidden="true" strokeWidth={1.8} className="size-[18px]" />
            </Link>
          )}

          <Brand />

          <SearchInput variant="desktop" inputRef={searchRef} />

          <div className="ml-auto hidden items-center gap-2.5 sm:gap-3 lg:flex">
            {user ? (
              <>
                <ButtonLink href="/questions/new" size="md">
                  + Tanya
                </ButtonLink>
                <UserAvatar name={user.name} size="md" />
                <Link
                  href={`/users/${user.id}`}
                  className="max-w-[120px] truncate text-[13px] font-medium text-foreground transition hover:text-primary"
                >
                  {user.name}
                </Link>
                {user.role === "ADMIN" && (
                  <Link href="/admin" className="hidden sm:inline-flex">
                    <Badge
                      variant="outline"
                      className="h-auto rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition hover:border-brand-border hover:text-primary"
                    >
                      Admin
                    </Badge>
                  </Link>
                )}
                <form action={logout}>
                  <Button type="submit" variant="ghost" size="xs">
                    Keluar
                  </Button>
                </form>
              </>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="md">
                  Masuk
                </ButtonLink>
                <ButtonLink href="/register" size="md">
                  Daftar
                </ButtonLink>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="-mr-1 ml-auto text-foreground lg:hidden"
          >
            {menuOpen ? (
              <X aria-hidden="true" strokeWidth={2} className="size-5" />
            ) : (
              <Menu aria-hidden="true" strokeWidth={2} className="size-5" />
            )}
          </Button>
        </nav>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Tutup menu"
              className="fixed inset-0 z-30 cursor-default lg:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <div
              id="mobile-menu"
              className="absolute top-[60px] right-3 z-50 w-60 rounded-[12px] border border-border bg-card p-2 shadow-card-hover lg:hidden"
            >
              {user ? (
                <>
                  <Link
                    href={`/users/${user.id}`}
                    className="flex items-center gap-2.5 rounded-[9px] px-2 py-2 transition hover:bg-muted"
                  >
                    <UserAvatar name={user.name} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-foreground">{user.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {user.role === "ADMIN" ? "Admin" : "Mahasiswa"}
                      </p>
                    </div>
                  </Link>
                  <div className="my-1.5 h-px bg-divider" />
                  <ButtonLink href="/questions/new" size="md" className="w-full justify-center">
                    <Plus aria-hidden="true" className="size-4" />
                    Tanya
                  </ButtonLink>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="mt-1 flex h-9 items-center rounded-[9px] px-2.5 text-[12px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                      Panel Admin
                    </Link>
                  )}
                  <form action={logout} className="mt-1">
                    <Button
                      type="submit"
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start px-2.5 text-muted-foreground"
                    >
                      Keluar
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <ButtonLink href="/login" variant="ghost" size="md" className="w-full justify-start">
                    Masuk
                  </ButtonLink>
                  <ButtonLink href="/register" size="md" className="mt-1 w-full justify-center">
                    Daftar
                  </ButtonLink>
                </>
              )}
            </div>
          </>
        )}
      </header>

      {isHome && (
        <div className="mx-auto w-full max-w-[1240px] px-4 pt-3 sm:px-6 lg:hidden">
          <SearchInput variant="mobile" />
        </div>
      )}

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-3 pb-10 sm:px-6 lg:px-0 lg:pt-9">
        {children}
      </main>

      <footer className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-7 text-[9.5px] text-muted-foreground sm:px-6 lg:px-0 lg:pb-8 lg:text-[11px]">
        <span>Forum Kuliah · Tugas Besar Pemrograman Web</span>
        <span className="hidden sm:inline">Next.js 16 · MySQL · Prisma</span>
      </footer>
    </div>
  );
}
