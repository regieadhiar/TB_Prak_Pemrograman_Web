"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canModify, requireUser } from "@/lib/guard";
import { fieldErrors, questionSchema, updateQuestionSchema, type FormState } from "@/lib/validation";

export async function createQuestion(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = questionSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    tagIds: formData.getAll("tagIds"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { title, body, tagIds } = parsed.data;
  const q = await prisma.question.create({
    data: { title, body, authorId: user.id, tags: { create: tagIds.map((tagId) => ({ tagId })) } },
  });
  revalidatePath("/");
  redirect(`/questions/${q.id}`);
}

export async function updateQuestion(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = updateQuestionSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    body: formData.get("body"),
    tagIds: formData.getAll("tagIds"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { id, title, body, tagIds } = parsed.data;
  const existing = await prisma.question.findUnique({ where: { id }, select: { authorId: true } });
  if (!existing) return { ok: false, message: "Pertanyaan tidak ditemukan" };
  if (!canModify(user, existing.authorId)) return { ok: false, message: "Anda tidak berhak mengubah pertanyaan ini" };

  await prisma.$transaction([
    prisma.questionTag.deleteMany({ where: { questionId: id } }),
    prisma.question.update({
      where: { id },
      data: { title, body, tags: { create: tagIds.map((tagId) => ({ tagId })) } },
    }),
  ]);
  revalidatePath(`/questions/${id}`);
  revalidatePath("/");
  redirect(`/questions/${id}`);
}

export async function deleteQuestion(questionId: number): Promise<FormState> {
  const user = await requireUser();

  if (!Number.isInteger(questionId) || questionId <= 0) {
    return { ok: false, message: "ID pertanyaan tidak valid" };
  }

  const q = await prisma.question.findUnique({
    where: { id: questionId },
    select: { authorId: true },
  });
  if (!q) return { ok: false, message: "Pertanyaan tidak ditemukan" };
  if (!canModify(user, q.authorId)) return { ok: false, message: "Anda tidak berhak menghapus pertanyaan ini" };

  await prisma.$transaction([
    prisma.question.update({ where: { id: questionId }, data: { acceptedAnswerId: null } }),
    prisma.question.delete({ where: { id: questionId } }),
  ]);
  revalidatePath("/");
  redirect("/");
}
