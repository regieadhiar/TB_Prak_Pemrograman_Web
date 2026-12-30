"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[520px] flex-col items-center justify-center px-4 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
        <TriangleAlert aria-hidden="true" className="size-7" strokeWidth={1.8} />
      </span>
      <h1 className="mt-5 text-[22px] leading-[28px] font-bold tracking-[-0.4px] text-foreground">
        Terjadi kesalahan
      </h1>
      <p className="mt-2 text-[12.5px] leading-[19px] text-muted-foreground">
        Halaman ini gagal dimuat. Coba lagi; jika masalah berlanjut, kembali ke beranda.
      </p>
      {digest && (
        <p className="mt-2 text-[10.5px] leading-[14px] text-faint">Kode kesalahan: {digest}</p>
      )}
      <div className="mt-5 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Button
          type="button"
          onClick={() => retry()}
          className="h-[42px] rounded-[10px] px-5 text-[12px]"
        >
          <RefreshCw aria-hidden="true" className="size-3.5" />
          Coba lagi
        </Button>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-[42px] rounded-[10px] px-5 text-[12px]"
          )}
        >
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
