"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUser } from "@/lib/guard";
import { createSession } from "@/lib/session";
import { profileSchema, fieldErrors, type FormState } from "@/lib/validation";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    bio: formData.get("bio") || undefined,
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { name } = parsed.data;
  const bio = parsed.data.bio?.trim() || null;

  await prisma.user.update({ where: { id: user.id }, data: { name, bio } });
  await createSession({ id: user.id, name, role: user.role });
  revalidatePath("/");
  revalidatePath(`/users/${user.id}`);
  redirect(`/users/${user.id}`);
}

export async function deleteUser(userId: number): Promise<FormState> {
  const admin = await requireAdmin();
  if (userId === admin.id) return { ok: false, message: "Tidak dapat menghapus akun sendiri" };

  const target = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!target) return { ok: false, message: "Pengguna tidak ditemukan" };
  if (target.role === "ADMIN") return { ok: false, message: "Akun admin tidak dapat dihapus" };

  await prisma.$transaction([
    prisma.question.updateMany({
      where: { OR: [{ authorId: userId }, { acceptedAnswer: { authorId: userId } }] },
      data: { acceptedAnswerId: null },
    }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
  revalidatePath("/admin");
  return { ok: true };
}
