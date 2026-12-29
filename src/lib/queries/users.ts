import { prisma } from "@/lib/prisma";

export const REPUTATION_POINTS = {
  questionUpvote: 5,
  answerUpvote: 10,
  acceptedAnswer: 15,
} as const;

export async function getUserProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, bio: true, role: true, createdAt: true },
  });
  if (!user) return null;

  const [questionVotes, answerVotes, acceptedCount, questions, answers] = await Promise.all([
    prisma.vote.count({ where: { question: { authorId: userId } } }),
    prisma.vote.count({ where: { answer: { authorId: userId } } }),
    prisma.answer.count({
      where: { authorId: userId, acceptedFor: { isNot: null }, NOT: { question: { authorId: userId } } },
    }),
    prisma.question.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        createdAt: true,
        tags: { select: { tag: { select: { name: true, slug: true } } } },
        _count: { select: { answers: true, votes: true } },
      },
    }),
    prisma.answer.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        body: true,
        createdAt: true,
        questionId: true,
        question: { select: { id: true, title: true } },
        _count: { select: { votes: true } },
      },
    }),
  ]);

  const pointsFromQuestionVotes = questionVotes * REPUTATION_POINTS.questionUpvote;
  const pointsFromAnswerVotes = answerVotes * REPUTATION_POINTS.answerUpvote;
  const pointsFromAccepted = acceptedCount * REPUTATION_POINTS.acceptedAnswer;
  const reputation = pointsFromQuestionVotes + pointsFromAnswerVotes + pointsFromAccepted;

  return {
    ...user,
    reputation,
    reputationBreakdown: {
      questionVotes,
      answerVotes,
      acceptedCount,
      pointsFromQuestionVotes,
      pointsFromAnswerVotes,
      pointsFromAccepted,
    },
    stats: {
      questions: questions.length,
      answers: answers.length,
      upvotesReceived: questionVotes + answerVotes,
      questionVotes,
      answerVotes,
      acceptedCount,
    },
    questions,
    answers,
  };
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

  for (const question of questions) {
    add(question.authorId, question._count.votes * REPUTATION_POINTS.questionUpvote);
  }
  for (const answer of answers) {
    add(answer.authorId, answer._count.votes * REPUTATION_POINTS.answerUpvote);
    if (answer.acceptedFor && answer.acceptedFor.authorId !== answer.authorId) {
      add(answer.authorId, REPUTATION_POINTS.acceptedAnswer);
    }
  }

  return users
    .map((user) => ({ ...user, reputation: scores.get(user.id) ?? 0 }))
    .sort((a, b) => b.reputation - a.reputation || a.id - b.id)
    .slice(0, limit);
}
