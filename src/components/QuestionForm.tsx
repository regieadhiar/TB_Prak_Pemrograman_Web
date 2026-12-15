"use client";

import { useActionState, useState, type FormEvent } from "react";
import { createQuestion } from "@/actions/question";
import { fieldErrors, questionSchema, type FormState } from "@/lib/validation";

const initial: FormState = { ok: false };

export function QuestionForm({ tags }: { tags: { id: number; name: string }[] }) {
  const [state, formAction, pending] = useActionState(createQuestion, initial);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});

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
    <form action={formAction} onSubmit={onSubmit} noValidate className="space-y-4 rounded border bg-white p-6">
      <div>
        <label className="block text-sm font-medium">Judul</label>
        <input name="title" required minLength={10} maxLength={200} aria-invalid={!!errors?.title} className="mt-1 w-full rounded border px-3 py-2" />
        {errors?.title && <p role="alert" className="text-sm text-red-600">{errors.title[0]}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium">Isi pertanyaan</label>
        <textarea name="body" required minLength={20} maxLength={10000} rows={8} aria-invalid={!!errors?.body} className="mt-1 w-full rounded border px-3 py-2" />
        {errors?.body && <p role="alert" className="text-sm text-red-600">{errors.body[0]}</p>}
      </div>
      <div>
        <p className="text-sm font-medium">Tag (1-3)</p>
        <div className="mt-2 flex flex-wrap gap-3">
          {tags.map((t) => (
            <label key={t.id} className="flex items-center gap-1 text-sm">
              <input type="checkbox" name="tagIds" value={t.id} /> {t.name}
            </label>
          ))}
        </div>
        {errors?.tagIds && <p role="alert" className="text-sm text-red-600">{errors.tagIds[0]}</p>}
      </div>
      <button disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50">
        {pending ? "Mengirim..." : "Kirim"}
      </button>
    </form>
  );
}
