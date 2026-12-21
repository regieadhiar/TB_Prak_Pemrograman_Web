"use client";

import { useActionState, useState, type FormEvent } from "react";
import { updateQuestion } from "@/actions/question";
import { fieldErrors, questionSchema, type FormState } from "@/lib/validation";
import { MarkdownEditor } from "@/components/MarkdownEditor";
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
} from "@/components/ui";
import { cn } from "@/lib/utils";

const initial: FormState = { ok: false };

type EditQuestionFormProps = {
  id: number;
  title: string;
  body: string;
  tags: { id: number; name: string }[];
  selectedTagIds: number[];
};

export function EditQuestionForm({
  id,
  title,
  body,
  tags,
  selectedTagIds,
}: EditQuestionFormProps) {
  const [state, formAction, pending] = useActionState(updateQuestion, initial);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});
  const [titleLength, setTitleLength] = useState(title.length);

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
    <Card
      radius="lg"
      className="rounded-none border-0 bg-transparent p-0 shadow-none sm:rounded-[16px] sm:border sm:border-border sm:bg-card sm:p-7 sm:shadow-card lg:p-8"
    >
      <form action={formAction} onSubmit={onSubmit} noValidate>
        <input type="hidden" name="id" value={id} />

        {state.message && (
          <Alert variant="destructive" className="mb-5 sm:mb-6">
            {state.message}
          </Alert>
        )}

        <FieldGroup className="gap-5 sm:gap-6">
          <Field data-invalid={!!errors?.title || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="edit-question-title">Judul</FieldLabel>
              <span className="text-[9.5px] text-muted-foreground sm:text-[11px]">10–200 karakter</span>
            </div>
            <div className="relative">
              <Input
                id="edit-question-title"
                name="title"
                defaultValue={title}
                required
                minLength={10}
                maxLength={200}
                aria-invalid={!!errors?.title || undefined}
                onChange={(e) => setTitleLength(e.target.value.length)}
                className="pr-14 text-[12.5px] sm:pr-16 sm:text-[14px]"
              />
              <span
                className={cn(
                  "pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[9.5px] text-muted-foreground sm:right-4 sm:text-[11px]",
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
              <FieldLabel htmlFor="edit-question-body">Isi pertanyaan</FieldLabel>
              <span className="text-[9.5px] text-muted-foreground sm:text-[11px]">
                Markdown &amp; kode didukung
              </span>
            </div>
            <MarkdownEditor
              id="edit-question-body"
              initialValue={body}
              invalid={!!errors?.body}
            />
            <FieldDescription>Tip: tempel kode di antara ``` agar mudah dibaca.</FieldDescription>
            <FieldError>{errors?.body?.[0]}</FieldError>
          </Field>

          <Field data-invalid={!!errors?.tagIds || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel>Tag</FieldLabel>
              <span className="text-[9.5px] text-muted-foreground sm:text-[11px]">Pilih 1–3 tag</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <label key={tag.id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name="tagIds"
                    value={tag.id}
                    defaultChecked={selectedTagIds.includes(tag.id)}
                    className="peer sr-only"
                  />
                  <span className="inline-flex min-h-[30px] items-center rounded-[7px] border border-border bg-card px-3 py-1.5 text-[10.5px] font-medium text-muted-foreground transition hover:border-brand-border hover:text-primary peer-checked:border-transparent peer-checked:bg-accent peer-checked:text-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/20 sm:text-[11px]">
                    {tag.name}
                  </span>
                </label>
              ))}
            </div>
            <FieldDescription>Maksimal 3 tag per pertanyaan</FieldDescription>
            <FieldError>{errors?.tagIds?.[0]}</FieldError>
          </Field>

          <div>
            <Separator className="mb-5 hidden bg-divider sm:block" />
            <div className="grid grid-cols-[2fr_3fr] gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
              <ButtonLink href={`/questions/${id}`} variant="outline" size="lg" className="w-full font-medium sm:w-auto">
                Batal
              </ButtonLink>
              <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
                {pending ? "Menyimpan..." : "Simpan perubahan"}
              </Button>
            </div>
          </div>
        </FieldGroup>
      </form>
    </Card>
  );
}
