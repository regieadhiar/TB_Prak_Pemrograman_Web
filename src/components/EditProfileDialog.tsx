"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";
import { ProfileForm } from "@/components/ProfileForm";

export function EditProfileDialog({
  user,
}: {
  user: { id: number; name: string; bio: string | null; email: string };
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "h-[42px] w-full rounded-[10px] border-brand-border bg-card text-[12.5px] font-semibold text-primary hover:border-brand-border hover:bg-accent hover:text-primary"
        )}
      >
        Edit profil
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#0F172A]/55" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-32px)] w-[640px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[16px] border border-border bg-card p-5 shadow-[0_20px_50px_rgba(15,23,42,0.25)] outline-none sm:p-7">
          <Dialog.Title className="text-[21px] leading-[25px] font-bold tracking-[-0.3px] text-foreground">
            Edit profil
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-[12.5px] leading-[19px] text-muted-foreground">
            Nama dan bio ini tampil di profil publik serta di setiap pertanyaan dan jawabanmu.
          </Dialog.Description>
          <ProfileForm
            user={user}
            variant="dialog"
            onCancel={() => setOpen(false)}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
