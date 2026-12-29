"use client";

import { useActionState } from "react";
import { login } from "@/actions/auth";
import type { FormState } from "@/lib/validation";
import {
  Alert,
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  TextLink,
} from "@/components/ui";

const initial: FormState = { ok: false };

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(login, initial);
  const registerHref = next ? `/register?next=${encodeURIComponent(next)}` : "/register";

  return (
    <div>
      <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.4px] text-foreground sm:text-[30px] sm:leading-tight sm:tracking-[-0.6px]">Masuk</h1>
      <p className="mt-1.5 text-[12px] leading-[18px] text-muted-foreground sm:text-[13.5px]">
        Selamat datang kembali. Masuk untuk bertanya dan menjawab.
      </p>

      {state.message && (
        <Alert variant="destructive" className="mt-5">
          {state.message}
        </Alert>
      )}

      <form action={formAction} className="mt-7 sm:mt-8">
        {next && <input type="hidden" name="next" value={next} />}
        <FieldGroup className="gap-5">
          <Field data-invalid={!!state.errors?.email || undefined}>
            <FieldLabel htmlFor="login-email" className="text-[11.5px] sm:text-[12.5px]">
              Email
            </FieldLabel>
            <Input
              id="login-email"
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
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="login-password" className="text-[11.5px] sm:text-[12.5px]">
                Password
              </FieldLabel>
              <span className="text-[10.5px] font-medium text-primary sm:text-[11.5px]">Lupa password?</span>
            </div>
            <Input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!state.errors?.password || undefined}
            />
            <FieldError>{state.errors?.password?.[0]}</FieldError>
          </Field>

          <Button type="submit" size="xl" className="mt-3 max-sm:h-[46px] max-sm:text-[13px]" disabled={pending}>
            {pending ? "Memproses..." : "Masuk"}
          </Button>
        </FieldGroup>
      </form>

      <div className="mt-8 sm:mt-9">
        <p className="text-[12px] text-muted-foreground sm:text-[13px]">
          Belum punya akun? <TextLink href={registerHref}>Daftar</TextLink>
        </p>
        <p className="mt-2.5 text-[10px] leading-[15px] text-muted-foreground sm:text-[10.5px]">
          Dengan masuk, kamu menyetujui aturan komunitas Forum Kuliah.
        </p>
      </div>
    </div>
  );
}
