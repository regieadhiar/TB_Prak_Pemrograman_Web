"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canModify, requireUser } from "@/lib/guard";
import { acceptAnswerSchema, answerSchema, fieldErrors, updateAnswerSchema, type FormState } from "@/lib/validation";

export async function createAnswer(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = answerSchema.safeParse({
    questionId: formData.get("questionId"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { questionId, body } = parsed.data;
  await prisma.answer.create({ data: { questionId, body, authorId: user.id } });
  revalidatePath(`/questions/${questionId}`);
  revalidatePath("/");
  return { ok: true };
}

export async function updateAnswer(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = updateAnswerSchema.safeParse({ id: formData.get("id"), body: formData.get("body") });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { id, body } = parsed.data;
  const a = await prisma.answer.findUnique({ where: { id }, select: { authorId: true, questionId: true } });
  if (!a) return { ok: false, message: "Jawaban tidak ditemukan" };
  if (!canModify(user, a.authorId)) return { ok: false, message: "Anda tidak berhak mengubah jawaban ini" };

  await prisma.answer.update({ where: { id }, data: { body } });
  revalidatePath(`/questions/${a.questionId}`);
  return { ok: true };
}

export async function deleteAnswer(answerId: number): Promise<FormState> {
  const user = await requireUser();
  const a = await prisma.answer.findUnique({ where: { id: answerId }, select: { authorId: true, questionId: true } });
  if (!a) return { ok: false, message: "Jawaban tidak ditemukan" };
  if (!canModify(user, a.authorId)) return { ok: false, message: "Anda tidak berhak menghapus jawaban ini" };

  await prisma.answer.delete({ where: { id: answerId } });
  revalidatePath(`/questions/${a.questionId}`);
  revalidatePath("/");
  return { ok: true };
}

export async function acceptAnswer(formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = acceptAnswerSchema.safeParse({
    questionId: formData.get("questionId"),
    answerId: formData.get("answerId"),
  });
  if (!parsed.success) return { ok: false, message: "Data tidak valid" };

  const { questionId, answerId } = parsed.data;
  const question = await prisma.question.findUnique({ where: { id: questionId }, select: { authorId: true } });
  if (!question) return { ok: false, message: "Pertanyaan tidak ditemukan" };
  if (question.authorId !== user.id) return { ok: false, message: "Hanya pembuat pertanyaan yang dapat menerima jawaban" };

  const answer = await prisma.answer.findUnique({ where: { id: answerId }, select: { questionId: true } });
  if (!answer || answer.questionId !== questionId) return { ok: false, message: "Jawaban tidak sesuai dengan pertanyaan ini" };

  await prisma.question.update({ where: { id: questionId }, data: { acceptedAnswerId: answerId } });
  revalidatePath(`/questions/${questionId}`);
  revalidatePath("/");
  return { ok: true };
}
