"use client";

import { useActionState, useState, type FormEvent } from "react";
import { createAnswer } from "@/actions/answer";
import { answerSchema, fieldErrors, type FormState } from "@/lib/validation";
import { MarkdownEditor } from "@/components/MarkdownEditor";
import {
  Alert,
  Button,
  Card,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui";

const initial: FormState = { ok: false };

export function AnswerForm({ questionId }: { questionId: number }) {
  const [editorKey, setEditorKey] = useState(0);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});

  const [state, formAction, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await createAnswer(prev, formData);
      if (result.ok) setEditorKey((k) => k + 1);
      return result;
    },
    initial
  );

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const parsed = answerSchema.safeParse({
      questionId: fd.get("questionId"),
      body: fd.get("body"),
    });
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(fieldErrors(parsed.error));
      return;
    }
    setClientErrors({});
  }

  const errors = { ...state.errors, ...clientErrors };

  return (
    <Card
      radius="lg"
      className="mt-6 rounded-[12px] border border-border bg-card p-3.5 shadow-none sm:rounded-[16px] sm:p-5 lg:p-6"
    >
      <form action={formAction} onSubmit={onSubmit} noValidate>
        <input type="hidden" name="questionId" value={questionId} />

        {state.message && (
          <Alert variant="destructive" className="mb-4">
            {state.message}
          </Alert>
        )}

        {state.ok && !state.message && (
          <Alert variant="info" className="mb-4">
            Jawaban berhasil dikirim.
          </Alert>
        )}

        <FieldGroup className="gap-4">
          <Field data-invalid={!!errors?.body || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="answer-body" className="text-[14px] font-semibold sm:text-[16px]">
                Jawaban Anda
              </FieldLabel>
              <span className="text-[9.5px] text-muted-foreground sm:text-[11px]">
                Min. 10 karakter · Markdown didukung
              </span>
            </div>
            <MarkdownEditor
              key={editorKey}
              id="answer-body"
              invalid={!!errors?.body}
              minLength={10}
              rows={5}
              ariaLabel="Isi jawaban dalam Markdown"
              minHeightClass="min-h-[140px] sm:min-h-[160px]"
              placeholder="Tulis jawaban atau solusi secara jelas menggunakan Markdown..."
            />
            <FieldDescription>Tip: gunakan blok kode ``` untuk cuplikan program.</FieldDescription>
            <FieldError>{errors?.body?.[0]}</FieldError>
          </Field>

          <div className="flex justify-end">
            <Button type="submit" size="md" disabled={pending} className="w-full sm:w-auto">
              {pending ? "Mengirim..." : "Kirim jawaban"}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </Card>
  );
}
