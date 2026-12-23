"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { acceptAnswer, deleteAnswer, updateAnswer } from "@/actions/answer";
import type { listAnswersByQuestion } from "@/lib/queries/answers";
import { formatRelativeTime } from "@/lib/format";
import { fieldErrors, updateAnswerSchema, type FormState } from "@/lib/validation";
import {
  AcceptedBadge,
  Alert,
  Button,
  Card,
  Field,
  FieldError,
  FieldGroup,
  UserAvatar,
  VoteBox,
} from "@/components/ui";
import { MarkdownEditor } from "@/components/MarkdownEditor";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { cn } from "@/lib/utils";

type AnswerItem = Awaited<ReturnType<typeof listAnswersByQuestion>>[number];

const initialEditState: FormState = { ok: false };

function AuthorMeta({ answer, className }: { answer: AnswerItem; className?: string }) {
  const isEdited =
    new Date(answer.updatedAt).getTime() - new Date(answer.createdAt).getTime() > 1000;

  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      <UserAvatar name={answer.author.name} size="author" />
      <div className="min-w-0">
        <Link
          href={`/users/${answer.authorId}`}
          className="text-[10.5px] font-semibold text-foreground transition hover:text-primary sm:text-[13px]"
        >
          {answer.author.name}
        </Link>
        <p className="text-[9px] text-muted-foreground sm:text-[11px]">
          {formatRelativeTime(answer.createdAt)}
          {isEdited ? " · diedit" : ""}
        </p>
      </div>
    </div>
  );
}

export function AnswerCard({
  answer: a,
  accepted,
  canEdit = false,
  canAccept = false,
}: {
  answer: AnswerItem;
  accepted: boolean;
  canEdit?: boolean;
  canAccept?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const [accepting, startAccept] = useTransition();

  const [editState, editAction, saving] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await updateAnswer(prev, formData);
      if (result.ok) setEditing(false);
      return result;
    },
    initialEditState
  );

  function handleEditSubmit(e: FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const parsed = updateAnswerSchema.safeParse({
      id: fd.get("id"),
      body: fd.get("body"),
    });
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(fieldErrors(parsed.error));
      return;
    }
    setClientErrors({});
  }

  function handleDelete() {
    const message = accepted
      ? "Jawaban ini sedang berstatus diterima. Jika dihapus, jawaban beserta upvotenya akan hilang permanen dan pertanyaan kembali tanpa jawaban diterima. Lanjutkan?"
      : "Apakah kamu yakin ingin menghapus jawaban ini beserta upvotenya secara permanen?";

    if (!window.confirm(message)) return;

    setActionError(null);
    startDelete(async () => {
      const result = await deleteAnswer(a.id);
      if (!result.ok && result.message) {
        setActionError(result.message);
      }
    });
  }

  function handleAccept() {
    if (accepting || accepted) return;

    const formData = new FormData();
    formData.set("questionId", String(a.questionId));
    formData.set("answerId", String(a.id));

    setActionError(null);
    startAccept(async () => {
      const result = await acceptAnswer(formData);
      if (!result.ok && result.message) {
        setActionError(result.message);
      }
    });
  }

  const errors = { ...editState.errors, ...clientErrors };
  const actionBtnClass =
    "max-sm:h-[26px] max-sm:rounded-[7px] max-sm:px-2.5 max-sm:text-[10px] max-sm:font-medium";

  const showActions = !editing && (canEdit || (canAccept && !accepted));
  const actionButtons = showActions && (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {canAccept && !accepted && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={accepting}
          onClick={handleAccept}
          className={cn(
            "border-success-border bg-success-soft text-success hover:bg-success hover:text-white",
            actionBtnClass
          )}
        >
          <Check aria-hidden="true" className="size-3.5" />
          {accepting ? "Menyimpan..." : "Terima"}
        </Button>
      )}
      {canEdit && (
        <>
          <Button
            type="button"
            variant="subtle"
            size="sm"
            className={actionBtnClass}
            onClick={() => {
              setClientErrors({});
              setActionError(null);
              setEditing(true);
            }}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={deleting}
            className={actionBtnClass}
            onClick={handleDelete}
          >
            {deleting ? "Menghapus..." : "Hapus"}
          </Button>
        </>
      )}
    </div>
  );

  return (
    <Card
      radius="lg"
      className={cn(
        "relative flex flex-col gap-3 overflow-hidden rounded-[12px] p-3.5 shadow-none sm:flex-row sm:gap-4 sm:rounded-[16px] sm:p-5 lg:p-6",
        accepted ? "border-success-border bg-success-soft" : "border-border bg-card"
      )}
    >
      {accepted && (
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 hidden h-full w-1 bg-success sm:block"
        />
      )}
      <VoteBox count={a._count.votes} className="mt-0.5 hidden sm:flex" />
      <div
        className={cn(
          "hidden w-px shrink-0 self-stretch sm:block",
          accepted ? "bg-[#d1fae5]" : "bg-divider"
        )}
      />

      <div className="min-w-0 flex-1">
        {actionError && (
          <Alert variant="destructive" className="mb-3">
            {actionError}
          </Alert>
        )}

        {editing ? (
          <form action={editAction} onSubmit={handleEditSubmit} noValidate>
            <input type="hidden" name="id" value={a.id} />
            {editState.message && (
              <Alert variant="destructive" className="mb-3">
                {editState.message}
              </Alert>
            )}
            <FieldGroup className="gap-3">
              <Field data-invalid={!!errors?.body || undefined}>
                <MarkdownEditor
                  key={`edit-${a.id}-${a.updatedAt.toString()}`}
                  id={`edit-answer-${a.id}`}
                  initialValue={a.body}
                  invalid={!!errors?.body}
                  minLength={10}
                  rows={5}
                  ariaLabel="Edit isi jawaban dalam Markdown"
                  minHeightClass="min-h-[130px] sm:min-h-[150px]"
                  placeholder="Edit jawabanmu (minimal 10 karakter)..."
                />
                <FieldError>{errors?.body?.[0]}</FieldError>
              </Field>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setClientErrors({});
                    setEditing(false);
                  }}
                >
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan"}
                </Button>
              </div>
            </FieldGroup>
          </form>
        ) : accepted ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <AcceptedBadge className="h-[22px] gap-1 rounded-[6px] bg-white px-2.5 text-[9.5px] sm:h-[26px] sm:gap-1.5 sm:rounded-[8px] sm:px-3 sm:text-[11px]" />
              {actionButtons}
            </div>
            <MarkdownRenderer content={a.body} className="answer-body mt-2.5 sm:mt-3" />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:mt-5">
              <AuthorMeta answer={a} />
              <span className="inline-flex h-[26px] items-center gap-1.5 rounded-[7px] border border-border bg-white px-2.5 text-[10px] font-semibold text-[#475569] sm:hidden">
                <span aria-hidden="true" className="text-[8px]">▲</span>
                {a._count.votes}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="hidden items-start justify-between gap-3 sm:flex">
              <AuthorMeta answer={a} />
              {actionButtons}
            </div>
            <MarkdownRenderer content={a.body} className="answer-body sm:mt-4" />
            <p className="mt-4 hidden text-[11px] font-medium text-muted-foreground sm:block">
              ▲ {a._count.votes} upvote
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:hidden">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="inline-flex h-[26px] items-center gap-1.5 rounded-[7px] border border-border bg-muted px-2.5 text-[10px] font-semibold text-[#475569]">
                  <span aria-hidden="true" className="text-[8px]">▲</span>
                  {a._count.votes}
                </span>
                <span className="text-[9.5px] text-muted-foreground">
                  <Link
                    href={`/users/${a.authorId}`}
                    className="font-medium text-foreground transition hover:text-primary"
                  >
                    {a.author.name}
                  </Link>{" "}
                  · {formatRelativeTime(a.createdAt)}
                </span>
              </div>
              {actionButtons}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
