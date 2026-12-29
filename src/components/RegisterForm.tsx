"use client";

import { useActionState } from "react";
import { register } from "@/actions/auth";
import type { FormState } from "@/lib/validation";
import {
  Alert,
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  TextLink,
} from "@/components/ui";

const initial: FormState = { ok: false };

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(register, initial);
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <div>
      <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.4px] text-foreground sm:text-[30px] sm:leading-tight sm:tracking-[-0.6px]">Daftar</h1>
      <p className="mt-1.5 text-[12px] leading-[18px] text-muted-foreground sm:text-[13.5px]">Buat akun untuk mulai bertanya dan menjawab.</p>

      {state.message && (
        <Alert variant="destructive" className="mt-5">
          {state.message}
        </Alert>
      )}

      <form action={formAction} className="mt-6 sm:mt-7">
        {next && <input type="hidden" name="next" value={next} />}
        <FieldGroup className="gap-4">
          <Field data-invalid={!!state.errors?.name || undefined}>
            <FieldLabel htmlFor="register-name" className="text-[11.5px] sm:text-[12.5px]">
              Nama
            </FieldLabel>
            <Input
              id="register-name"
              name="name"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="Nama lengkap"
              aria-invalid={!!state.errors?.name || undefined}
            />
            <FieldError>{state.errors?.name?.[0]}</FieldError>
          </Field>

          <Field data-invalid={!!state.errors?.email || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="register-email" className="text-[11.5px] sm:text-[12.5px]">
                Email
              </FieldLabel>
              <span className="text-[10.5px] text-muted-foreground sm:text-[11px]">Harus unik</span>
            </div>
            <Input
              id="register-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@kampus.test"
              aria-invalid={!!state.errors?.email || undefined}
            />
            <FieldError>{state.errors?.email?.[0]}</FieldError>
          </Field>

          <Field data-invalid={!!state.errors?.password || undefined}>
            <FieldLabel htmlFor="register-password" className="text-[11.5px] sm:text-[12.5px]">
              Password
            </FieldLabel>
            <Input
              id="register-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={!!state.errors?.password || undefined}
            />
            <FieldDescription>Minimal 8 karakter.</FieldDescription>
            <FieldError>{state.errors?.password?.[0]}</FieldError>
          </Field>

          <Button type="submit" size="xl" className="mt-3 max-sm:h-[46px] max-sm:text-[13px]" disabled={pending}>
            {pending ? "Memproses..." : "Daftar"}
          </Button>
        </FieldGroup>
      </form>

      <div className="mt-7 sm:mt-8">
        <p className="text-[12px] text-muted-foreground sm:text-[13px]">
          Sudah punya akun? <TextLink href={loginHref}>Masuk</TextLink>
        </p>
        <p className="mt-2.5 text-[10px] leading-[15px] text-muted-foreground sm:text-[10.5px]">
          Dengan mendaftar, kamu menyetujui aturan komunitas Forum Kuliah.
        </p>
      </div>
    </div>
  );
}
