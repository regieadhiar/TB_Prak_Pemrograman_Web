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

export async function listTopContributors(limit = 4) {
  const [users, questions, answers] = await Promise.all([
    prisma.user.findMany({ select: { id: true, name: true, bio: true } }),
    prisma.question.findMany({ select: { authorId: true, _count: { select: { votes: true } } } }),
    prisma.answer.findMany({
      select: {
        authorId: true,
        _count: { select: { votes: true } },
        acceptedFor: { select: { authorId: true } },
      },
    }),
  ]);

  const scores = new Map<number, number>();
  const add = (userId: number, points: number) => {
    scores.set(userId, (scores.get(userId) ?? 0) + points);
  };

  for (const question of questions) add(question.authorId, question._count.votes * 5);
  for (const answer of answers) {
    add(answer.authorId, answer._count.votes * 10);
    if (answer.acceptedFor && answer.acceptedFor.authorId !== answer.authorId) add(answer.authorId, 15);
  }

  return users
    .map((user) => ({ ...user, reputation: scores.get(user.id) ?? 0 }))
    .sort((a, b) => b.reputation - a.reputation || a.id - b.id)
    .slice(0, limit);
}
