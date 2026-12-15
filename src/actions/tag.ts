"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guard";
import { fieldErrors, slugify, tagSchema, type FormState } from "@/lib/validation";

export async function createTag(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = tagSchema.safeParse({ name: formData.get("name"), description: formData.get("description") || undefined });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { name, description } = parsed.data;
  const slug = slugify(name);
  if (!slug) return { ok: false, errors: { name: ["Nama tag tidak valid"] } };
  try {
    await prisma.tag.create({ data: { name, slug, description } });
  } catch {
    return { ok: false, message: "Tag sudah ada" };
  }
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteTag(tagId: number): Promise<FormState> {
  await requireAdmin();
  const used = await prisma.questionTag.count({ where: { tagId } });
  if (used > 0) return { ok: false, message: "Tag masih dipakai pertanyaan" };
  await prisma.tag.delete({ where: { id: tagId } });
  revalidatePath("/admin");
  return { ok: true };
}
