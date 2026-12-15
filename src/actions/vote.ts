"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/guard";
import { voteSchema, type FormState } from "@/lib/validation";

export async function toggleVote(formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = voteSchema.safeParse({
    targetType: formData.get("targetType"),
    targetId: formData.get("targetId"),
  });
  if (!parsed.success) return { ok: false, message: "Data tidak valid" };

  const { targetType, targetId } = parsed.data;

  if (targetType === "question") {
    const q = await prisma.question.findUnique({ where: { id: targetId }, select: { authorId: true } });
    if (!q) return { ok: false, message: "Pertanyaan tidak ditemukan" };
    if (q.authorId === user.id) return { ok: false, message: "Tidak bisa upvote konten sendiri" };

    const existing = await prisma.vote.findUnique({
      where: { userId_questionId: { userId: user.id, questionId: targetId } },
    });
    if (existing) await prisma.vote.delete({ where: { id: existing.id } });
    else await prisma.vote.create({ data: { userId: user.id, questionId: targetId } });
    revalidatePath(`/questions/${targetId}`);
    revalidatePath("/");
    return { ok: true };
  }

  const a = await prisma.answer.findUnique({ where: { id: targetId }, select: { authorId: true, questionId: true } });
  if (!a) return { ok: false, message: "Jawaban tidak ditemukan" };
  if (a.authorId === user.id) return { ok: false, message: "Tidak bisa upvote konten sendiri" };

  const existing = await prisma.vote.findUnique({
    where: { userId_answerId: { userId: user.id, answerId: targetId } },
  });
  if (existing) await prisma.vote.delete({ where: { id: existing.id } });
  else await prisma.vote.create({ data: { userId: user.id, answerId: targetId } });
  revalidatePath(`/questions/${a.questionId}`);
  return { ok: true };
}
