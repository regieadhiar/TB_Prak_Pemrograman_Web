"use client";

import { useActionState, useState, type FormEvent } from "react";
import { createQuestion } from "@/actions/question";
import { fieldErrors, questionSchema, type FormState } from "@/lib/validation";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Separator,
  Textarea,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const initial: FormState = { ok: false };

export function QuestionForm({ tags }: { tags: { id: number; name: string }[] }) {
  const [state, formAction, pending] = useActionState(createQuestion, initial);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});
  const [titleLength, setTitleLength] = useState(0);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const result = questionSchema.safeParse({
      title: fd.get("title"),
      body: fd.get("body"),
      tagIds: fd.getAll("tagIds"),
    });
    if (!result.success) {
      e.preventDefault();
      setClientErrors(fieldErrors(result.error));
      return;
    }
    setClientErrors({});
  }

  const errors = { ...state.errors, ...clientErrors };

  return (
    <Card radius="lg" className="p-5 sm:p-7 lg:p-8">
      <form action={formAction} onSubmit={onSubmit} noValidate>
        {state.message && (
          <Alert variant="destructive" className="mb-6">
            {state.message}
          </Alert>
        )}

        <FieldGroup className="gap-6">
          <Field data-invalid={!!errors?.title || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="question-title">Judul</FieldLabel>
              <span className="text-[11px] text-muted-foreground">10–200 karakter</span>
            </div>
            <div className="relative">
              <Input
                id="question-title"
                name="title"
                required
                minLength={10}
                maxLength={200}
                placeholder="Tulis judul pertanyaan yang spesifik…"
                aria-invalid={!!errors?.title || undefined}
                onChange={(e) => setTitleLength(e.target.value.length)}
                className="pr-16 text-[14px]"
              />
              <span
                className={cn(
                  "pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[11px] text-muted-foreground",
                  errors?.title && "text-destructive"
                )}
              >
                {titleLength}/200
              </span>
            </div>
            <FieldError>{errors?.title?.[0]}</FieldError>
          </Field>

          <Field data-invalid={!!errors?.body || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="question-body">Isi masalah</FieldLabel>
              <span className="text-[11px] text-muted-foreground">Kode boleh disertakan</span>
            </div>
            <Textarea
              id="question-body"
              name="body"
              required
              minLength={20}
              maxLength={10000}
              rows={8}
              placeholder="Ceritakan masalahmu, kode yang sudah dicoba, dan hasil yang diharapkan…"
              aria-invalid={!!errors?.body || undefined}
            />
            <FieldDescription>Tip: tempel kode di antara ``` agar mudah dibaca.</FieldDescription>
            <FieldError>{errors?.body?.[0]}</FieldError>
          </Field>

          <Field data-invalid={!!errors?.tagIds || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel>Tag</FieldLabel>
              <span className="text-[11px] text-muted-foreground">Pilih 1–3 tag</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <label key={t.id} className="cursor-pointer">
                  <input type="checkbox" name="tagIds" value={t.id} className="peer sr-only" />
                  <span className="inline-flex min-h-[30px] items-center rounded-[7px] border border-border bg-card px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition hover:border-brand-border hover:text-primary peer-checked:border-transparent peer-checked:bg-accent peer-checked:text-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/20">
                    {t.name}
                  </span>
                </label>
              ))}
            </div>
            <FieldDescription>Maksimal 3 tag per pertanyaan</FieldDescription>
            <FieldError>{errors?.tagIds?.[0]}</FieldError>
          </Field>

          <Alert variant="info">
            Tulis langkah yang sudah dicoba dan pesan error lengkap — ini membantu penjawab menemukan akar masalah
            lebih cepat.
          </Alert>

          <div>
            <Separator className="mb-5 bg-divider" />
            <div className="flex flex-wrap items-center justify-end gap-3">
              <ButtonLink href="/" variant="outline" size="lg" className="font-medium">
                Batal
              </ButtonLink>
              <Button type="submit" size="lg" disabled={pending}>
                {pending ? "Mengirim..." : "Kirim pertanyaan"}
              </Button>
            </div>
          </div>
        </FieldGroup>
      </form>
    </Card>
  );
}
