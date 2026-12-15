import { prisma } from "@/lib/prisma";

export async function getUserProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, bio: true, role: true, createdAt: true },
  });
  if (!user) return null;

  const [questionVotes, answerVotes, acceptedCount] = await Promise.all([
    prisma.vote.count({ where: { question: { authorId: userId } } }),
    prisma.vote.count({ where: { answer: { authorId: userId } } }),
    prisma.answer.count({
      where: { authorId: userId, acceptedFor: { isNot: null }, NOT: { question: { authorId: userId } } },
    }),
  ]);

  const reputation = questionVotes * 5 + answerVotes * 10 + acceptedCount * 15;
  return { ...user, reputation, stats: { questionVotes, answerVotes, acceptedCount } };
}
