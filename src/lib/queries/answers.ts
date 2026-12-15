import { prisma } from "@/lib/prisma";

export async function listAnswersByQuestion(questionId: number) {
  return prisma.answer.findMany({
    where: { questionId },
    orderBy: [{ votes: { _count: "desc" } }, { createdAt: "asc" }],
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { votes: true } },
    },
  });
}
