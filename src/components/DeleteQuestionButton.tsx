"use client";

import { deleteQuestion } from "@/actions/question";
import { Button } from "@/components/ui";

export function DeleteQuestionButton({
  questionId,
  className,
}: {
  questionId: number;
  className?: string;
}) {
  async function handleDelete() {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus pertanyaan ini?"
    );

    if (!confirmed) return;

    await deleteQuestion(questionId);
  }

  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      className={className}
    >
      Hapus
    </Button>
  );
}
