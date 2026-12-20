"use client";

import { deleteQuestion } from "@/actions/question";

export function DeleteQuestionButton({
  questionId,
}: {
  questionId: number;
}) {
  async function handleDelete() {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus pertanyaan ini?"
    );

    if (!confirmed) return;

    await deleteQuestion(questionId);
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="text-red-600 underline"
    >
      Hapus
    </button>
  );
}