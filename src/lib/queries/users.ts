import { prisma } from "@/lib/prisma";
import {
  calculateReputation,
  isReputableAcceptedAnswer,
  REPUTATION_POINTS,
} from "@/lib/reputation";

export const PROFILE_PAGE_SIZE = 5;
export type ProfileTab = "questions" | "answers";

export async function getUserProfile(
  userId: number,
  options: { tab?: ProfileTab; page?: number } = {}
) {
  const tab: ProfileTab = options.tab === "answers" ? "answers" : "questions";
  const requestedPage = Number.isFinite(options.page) ? Math.trunc(options.page ?? 1) : 1;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, bio: true, role: true, createdAt: true },
  });
  if (!user) return null;

  const [questionVotes, answerVotes, acceptedAnswers, questionCount, answerCount] = await Promise.all([
    prisma.vote.count({ where: { question: { authorId: userId } } }),
    prisma.vote.count({ where: { answer: { authorId: userId } } }),
    prisma.answer.findMany({
      where: { authorId: userId, acceptedFor: { isNot: null } },
      select: { acceptedFor: { select: { authorId: true } } },
    }),
    prisma.question.count({ where: { authorId: userId } }),
    prisma.answer.count({ where: { authorId: userId } }),
  ]);

  const acceptedCount = acceptedAnswers.filter(
    (answer) => answer.acceptedFor && isReputableAcceptedAnswer(answer.acceptedFor.authorId, userId)
  ).length;

  const reputation = calculateReputation({ questionVotes, answerVotes, acceptedCount });
  const total = tab === "questions" ? questionCount : answerCount;
  const pages = Math.max(1, Math.ceil(total / PROFILE_PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), pages);
  const skip = (page - 1) * PROFILE_PAGE_SIZE;

  const questions =
    tab === "questions"
      ? await prisma.question.findMany({
          where: { authorId: userId },
          orderBy: { createdAt: "desc" },
          skip,
          take: PROFILE_PAGE_SIZE,
          select: {
            id: true,
            title: true,
            createdAt: true,
            tags: { select: { tag: { select: { name: true, slug: true } } } },
            _count: { select: { answers: true, votes: true } },
          },
        })
      : [];

  const answers =
    tab === "answers"
      ? await prisma.answer.findMany({
          where: { authorId: userId },
          orderBy: { createdAt: "desc" },
          skip,
          take: PROFILE_PAGE_SIZE,
          select: {
            id: true,
            body: true,
            createdAt: true,
            questionId: true,
            question: { select: { id: true, title: true } },
            _count: { select: { votes: true } },
          },
        })
      : [];

  return {
    ...user,
    reputation: reputation.total,
    reputationBreakdown: {
      questionVotes: reputation.questionVotes,
      answerVotes: reputation.answerVotes,
      acceptedCount: reputation.acceptedCount,
      pointsFromQuestionVotes: reputation.pointsFromQuestionVotes,
      pointsFromAnswerVotes: reputation.pointsFromAnswerVotes,
      pointsFromAccepted: reputation.pointsFromAccepted,
    },
    stats: {
      questions: questionCount,
      answers: answerCount,
      upvotesReceived: questionVotes + answerVotes,
      questionVotes,
      answerVotes,
      acceptedCount,
    },
    tab,
    page,
    pages,
    total,
    questions,
    answers,
  };
}

export async function getUserEmail(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });
  return user?.email ?? null;
}

export async function listTopContributors(limit = 4) {
  const safeLimit = Math.min(50, Math.max(1, Math.trunc(limit) || 4));
  const rows = await prisma.$queryRaw<
    Array<{ id: number; name: string; bio: string | null; reputation: number | bigint | string }>
  >`
    SELECT
      u.id,
      u.name,
      u.bio,
      CAST(
        COALESCE(qv.votes, 0) * ${REPUTATION_POINTS.questionUpvote}
        + COALESCE(av.votes, 0) * ${REPUTATION_POINTS.answerUpvote}
        + COALESCE(acc.accepted, 0) * ${REPUTATION_POINTS.acceptedAnswer}
        AS SIGNED
      ) AS reputation
    FROM users u
    LEFT JOIN (
      SELECT q.author_id AS user_id, COUNT(*) AS votes
      FROM votes v
      INNER JOIN questions q ON q.id = v.question_id
      GROUP BY q.author_id
    ) qv ON qv.user_id = u.id
    LEFT JOIN (
      SELECT a.author_id AS user_id, COUNT(*) AS votes
      FROM votes v
      INNER JOIN answers a ON a.id = v.answer_id
      GROUP BY a.author_id
    ) av ON av.user_id = u.id
    LEFT JOIN (
      SELECT a.author_id AS user_id, COUNT(*) AS accepted
      FROM answers a
      INNER JOIN questions q ON q.id = a.question_id
      WHERE q.accepted_answer_id = a.id AND q.author_id <> a.author_id
      GROUP BY a.author_id
    ) acc ON acc.user_id = u.id
    ORDER BY reputation DESC, u.id ASC
    LIMIT ${safeLimit}
  `;

  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    bio: row.bio,
    reputation: Number(row.reputation),
  }));
}
