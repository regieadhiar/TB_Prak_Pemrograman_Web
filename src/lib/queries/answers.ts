import { prisma } from "@/lib/prisma";

export async function listAnswersByQuestion(questionId: number) {
  const answers = await prisma.answer.findMany({
    where: { questionId },
    orderBy: [{ votes: { _count: "desc" } }, { createdAt: "asc" }],
    include: {
      author: { select: { id: true, name: true } },
      acceptedFor: { select: { id: true } },
      _count: { select: { votes: true } },
    },
  });

  return answers
    .map((answer) => ({
      ...answer,
      isAccepted: answer.acceptedFor !== null,
    }))
    .sort((a, b) => Number(b.isAccepted) - Number(a.isAccepted));
}
