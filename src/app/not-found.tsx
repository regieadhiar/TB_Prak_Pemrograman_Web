import { FileQuestion } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[520px] flex-col items-center justify-center px-4 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
        <FileQuestion aria-hidden="true" className="size-7" strokeWidth={1.8} />
      </span>
      <p className="mt-5 text-[11px] leading-[14px] font-semibold tracking-[0.08em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-1 text-[22px] leading-[28px] font-bold tracking-[-0.4px] text-foreground">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-[12.5px] leading-[19px] text-muted-foreground">
        Tautan mungkin sudah tidak berlaku, atau halaman sudah dipindahkan.
      </p>
      <ButtonLink
        href="/"
        className="mt-5 h-[42px] rounded-[10px] px-5 text-[12px] font-semibold"
      >
        Kembali ke beranda
      </ButtonLink>
    </div>
  );
}
