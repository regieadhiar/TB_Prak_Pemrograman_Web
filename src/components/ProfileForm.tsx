"use client";

import { useActionState, useState, type FormEvent } from "react";
import { updateProfile } from "@/actions/user";
import { fieldErrors, profileSchema, type FormState } from "@/lib/validation";
import {
  Alert,
  Button,
  ButtonLink,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Textarea,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const initial: FormState = { ok: false };

const NAME_MAX = 100;
const BIO_MAX = 255;

export function ProfileForm({
  user,
  variant,
  cancelHref,
  onCancel,
}: {
  user: { id: number; name: string; bio: string | null; email: string };
  variant: "dialog" | "page";
  cancelHref?: string;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateProfile, initial);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const parsed = profileSchema.safeParse({
      name,
      bio: bio.trim() ? bio : undefined,
    });
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(fieldErrors(parsed.error));
      return;
    }
    setClientErrors({});
  }

  const errors = { ...state.errors, ...clientErrors };
  const isDialog = variant === "dialog";

  const cancelButton = onCancel ? (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={onCancel}
      className={cn(
        "h-[42px] rounded-[10px] px-8 text-[12px] font-semibold",
        !isDialog && "w-[100px] flex-none px-0"
      )}
    >
      Batal
    </Button>
  ) : (
    <ButtonLink
      href={cancelHref ?? `/users/${user.id}`}
      variant="outline"
      className={cn(
        "h-[42px] rounded-[10px] px-8 text-[12px] font-semibold",
        !isDialog && "w-[100px] flex-none px-0"
      )}
    >
      Batal
    </ButtonLink>
  );

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={cn(isDialog ? "mt-6" : "mt-0")}
    >
      {state.message && (
        <Alert variant="destructive" className="mb-4">
          {state.message}
        </Alert>
      )}

      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors?.name || undefined}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="profile-name" className="text-[11.5px] font-semibold">
              Nama
            </FieldLabel>
            {!isDialog && (
              <span className="text-[9.5px] text-faint">
                {name.length}/{NAME_MAX}
              </span>
            )}
          </div>
          <div className="relative">
            <Input
              id="profile-name"
              name="name"
              required
              minLength={2}
              maxLength={NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              aria-invalid={!!errors?.name || undefined}
              className={cn(
                "h-11 text-[12.5px] font-medium sm:h-11 sm:text-[12.5px]",
                isDialog && "pr-[110px]"
              )}
            />
            {isDialog && (
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                2–{NAME_MAX} karakter
              </span>
            )}
          </div>
          <FieldError>{errors?.name?.[0]}</FieldError>
        </Field>

        <Field data-invalid={!!errors?.bio || undefined}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="profile-bio" className="text-[11.5px] font-semibold">
              Bio
            </FieldLabel>
            {isDialog ? (
              <span className="text-[10px] leading-[16px] text-muted-foreground">Maks. {BIO_MAX} karakter</span>
            ) : (
              <span className="text-[9.5px] text-faint">
                {bio.length}/{BIO_MAX}
              </span>
            )}
          </div>
          <Textarea
            id="profile-bio"
            name="bio"
            rows={3}
            maxLength={BIO_MAX}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Ceritakan singkat tentang dirimu…"
            aria-invalid={!!errors?.bio || undefined}
            className={cn(
              "text-[11.5px] leading-[18px] sm:text-[12.5px] sm:leading-[19px]",
              isDialog ? "min-h-[88px] px-3.5 py-2.5 sm:min-h-[88px]" : "min-h-[112px] px-3.5 py-2.5 sm:min-h-[112px]"
            )}
          />
          <div className="flex items-center justify-between gap-3">
            <FieldError>{errors?.bio?.[0]}</FieldError>
            {isDialog && (
              <span className="ml-auto text-[10px] leading-[16px] text-muted-foreground">
                {bio.length}/{BIO_MAX}
              </span>
            )}
          </div>
        </Field>

        <Field data-invalid={false}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="profile-email" className="text-[11.5px] font-semibold">
              Email
            </FieldLabel>
            {!isDialog && <span className="text-[9.5px] text-faint">Tidak dapat diubah</span>}
          </div>
          <Input
            id="profile-email"
            type="email"
            value={user.email}
            readOnly
            disabled
            tabIndex={-1}
            aria-describedby="profile-email-note"
            className="h-11 cursor-not-allowed border-border bg-muted text-[12px] text-muted-foreground opacity-100 sm:h-11 sm:text-[12px]"
          />
          <p id="profile-email-note" className="text-[10px] leading-[14px] text-muted-foreground">
            {isDialog
              ? "Email dipakai untuk masuk dan tidak dapat diubah di halaman ini."
              : "Email dipakai untuk masuk. Hubungi admin jika perlu mengganti."}
          </p>
        </Field>

        {isDialog && <div className="h-px bg-divider" />}

        <div
          className={cn(
            "flex items-center gap-2.5 pt-1",
            isDialog ? "justify-end" : "justify-start"
          )}
        >
          {cancelButton}
          <Button
            type="submit"
            disabled={pending}
            className={cn(
              "h-[42px] rounded-[10px] text-[12px] font-semibold",
              isDialog ? "w-[168px]" : "flex-1"
            )}
          >
            {pending ? "Menyimpan..." : isDialog ? "Simpan" : "Simpan perubahan"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
