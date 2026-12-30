import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateReputation,
  isReputableAcceptedAnswer,
  REPUTATION_POINTS,
} from "./reputation";

test("poin reputasi sesuai aturan bisnis", () => {
  assert.equal(REPUTATION_POINTS.questionUpvote, 5);
  assert.equal(REPUTATION_POINTS.answerUpvote, 10);
  assert.equal(REPUTATION_POINTS.acceptedAnswer, 15);
});

test("tanpa aktivitas reputasi bernilai 0", () => {
  const result = calculateReputation({ questionVotes: 0, answerVotes: 0, acceptedCount: 0 });
  assert.equal(result.total, 0);
  assert.equal(result.pointsFromQuestionVotes, 0);
  assert.equal(result.pointsFromAnswerVotes, 0);
  assert.equal(result.pointsFromAccepted, 0);
});

test("+5 per upvote pertanyaan", () => {
  const result = calculateReputation({ questionVotes: 3, answerVotes: 0, acceptedCount: 0 });
  assert.equal(result.pointsFromQuestionVotes, 15);
  assert.equal(result.pointsFromAnswerVotes, 0);
  assert.equal(result.pointsFromAccepted, 0);
  assert.equal(result.total, 15);
});

test("+10 per upvote jawaban", () => {
  const result = calculateReputation({ questionVotes: 0, answerVotes: 2, acceptedCount: 0 });
  assert.equal(result.pointsFromAnswerVotes, 20);
  assert.equal(result.total, 20);
});

test("+15 per jawaban diterima", () => {
  const result = calculateReputation({ questionVotes: 0, answerVotes: 0, acceptedCount: 4 });
  assert.equal(result.pointsFromAccepted, 60);
  assert.equal(result.total, 60);
});

test("gabungan komponen dijumlahkan dengan benar (skenario T26)", () => {
  const sari = calculateReputation({ questionVotes: 0, answerVotes: 1, acceptedCount: 1 });
  assert.equal(sari.pointsFromAnswerVotes, 10);
  assert.equal(sari.pointsFromAccepted, 15);
  assert.equal(sari.total, 25);

  const budi = calculateReputation({ questionVotes: 1, answerVotes: 0, acceptedCount: 0 });
  assert.equal(budi.total, 5);

  const lengkap = calculateReputation({ questionVotes: 2, answerVotes: 3, acceptedCount: 1 });
  assert.equal(lengkap.pointsFromQuestionVotes, 10);
  assert.equal(lengkap.pointsFromAnswerVotes, 30);
  assert.equal(lengkap.pointsFromAccepted, 15);
  assert.equal(lengkap.total, 55);
});

test("jawaban diterima sendiri tidak dihitung", () => {
  assert.equal(isReputableAcceptedAnswer(2, 2), false);
  assert.equal(isReputableAcceptedAnswer(2, 3), true);
  // Simulasi: jawaban sendiri diterima tidak menambah komponen acceptedCount.
  const acceptedFromOthers = [{ questionAuthorId: 2, answerAuthorId: 3 }].filter((item) =>
    isReputableAcceptedAnswer(item.questionAuthorId, item.answerAuthorId)
  );
  const selfAccepted = [{ questionAuthorId: 2, answerAuthorId: 2 }].filter((item) =>
    isReputableAcceptedAnswer(item.questionAuthorId, item.answerAuthorId)
  );
  assert.equal(acceptedFromOthers.length, 1);
  assert.equal(selfAccepted.length, 0);
  assert.equal(
    calculateReputation({ questionVotes: 0, answerVotes: 0, acceptedCount: selfAccepted.length }).total,
    0
  );
});
