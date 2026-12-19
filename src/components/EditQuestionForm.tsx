
"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { updateQuestion } from "@/actions/question";
import { fieldErrors, questionSchema, type FormState } from "@/lib/validation";
import { MarkdownEditor } from "@/components/MarkdownEditor";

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
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="space-y-4 rounded border bg-white p-6"
    >
      <input type="hidden" name="id" value={id} />

      <div>
        <label className="block text-sm font-medium">Judul</label>
        <input
          name="title"
          defaultValue={title}
          required
          minLength={10}
          maxLength={200}
          aria-invalid={!!errors?.title}
          className="mt-1 w-full rounded border px-3 py-2"
        />
        {errors?.title && (
          <p role="alert" className="text-sm text-red-600">
            {errors.title[0]}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium">Isi pertanyaan</label>
        <MarkdownEditor initialValue={body} />
        {errors?.body && (
          <p role="alert" className="text-sm text-red-600">
            {errors.body[0]}
          </p>
        )}
      </div>

      <div>
        <p className="text-sm font-medium">Tag (1-3)</p>

        <div className="mt-2 flex flex-wrap gap-3">
          {tags.map((tag) => (
            <label key={tag.id} className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                name="tagIds"
                value={tag.id}
                defaultChecked={selectedTagIds.includes(tag.id)}
              />
              {tag.name}
            </label>
          ))}
        </div>

        {errors?.tagIds && (
          <p role="alert" className="text-sm text-red-600">
            {errors.tagIds[0]}
          </p>
        )}
      </div>

      {state.message && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Simpan Perubahan"}
        </button>

        <Link
          href={`/questions/${id}`}
          className="rounded border px-4 py-2 hover:bg-gray-50"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
