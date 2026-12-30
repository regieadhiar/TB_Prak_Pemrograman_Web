import { Spinner } from "@/components/ui";

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[1100px] flex-col items-center justify-center gap-3 px-4 py-12">
      <Spinner className="size-6 text-primary" aria-label="Memuat halaman" />
      <p className="text-[12px] leading-[16px] text-muted-foreground">Memuat halaman...</p>
    </div>
  );
}
