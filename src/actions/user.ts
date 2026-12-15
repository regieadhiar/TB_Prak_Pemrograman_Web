"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guard";
import type { FormState } from "@/lib/validation";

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
