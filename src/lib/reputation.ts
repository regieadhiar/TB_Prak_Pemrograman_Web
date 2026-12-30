export const REPUTATION_POINTS = {
  questionUpvote: 5,
  answerUpvote: 10,
  acceptedAnswer: 15,
} as const;

export type ReputationCounts = {
  questionVotes: number;
  answerVotes: number;
  acceptedCount: number;
};

export function isReputableAcceptedAnswer(questionAuthorId: number, answerAuthorId: number) {
  return questionAuthorId !== answerAuthorId;
}

export function calculateReputation({
  questionVotes,
  answerVotes,
  acceptedCount,
}: ReputationCounts) {
  const pointsFromQuestionVotes = questionVotes * REPUTATION_POINTS.questionUpvote;
  const pointsFromAnswerVotes = answerVotes * REPUTATION_POINTS.answerUpvote;
  const pointsFromAccepted = acceptedCount * REPUTATION_POINTS.acceptedAnswer;

  return {
    questionVotes,
    answerVotes,
    acceptedCount,
    pointsFromQuestionVotes,
    pointsFromAnswerVotes,
    pointsFromAccepted,
    total: pointsFromQuestionVotes + pointsFromAnswerVotes + pointsFromAccepted,
  };
}
