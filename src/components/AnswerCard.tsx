import Link from "next/link";
import type { listAnswersByQuestion } from "@/lib/queries/answers";
import { formatRelativeTime } from "@/lib/format";
import { AcceptedBadge, Card, UserAvatar, VoteBox } from "@/components/ui";

type AnswerItem = Awaited<ReturnType<typeof listAnswersByQuestion>>[number];

function AuthorMeta({ answer }: { answer: AnswerItem }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <UserAvatar name={answer.author.name} size="sm" />
      <div className="min-w-0">
        <Link
          href={`/users/${answer.authorId}`}
          className="text-[13px] font-semibold text-foreground transition hover:text-primary"
        >
          {answer.author.name}
        </Link>
        <p className="text-[11px] text-muted-foreground">{formatRelativeTime(answer.createdAt)}</p>
      </div>
    </div>
  );
}

export function AnswerCard({ answer: a, accepted }: { answer: AnswerItem; accepted: boolean }) {
  return (
    <Card
      radius="lg"
      className={`relative flex gap-4 overflow-hidden p-5 shadow-none sm:p-6 ${
        accepted ? "border-success-border bg-success-soft" : "border-border bg-card"
      }`}
    >
      {accepted && <span aria-hidden="true" className="absolute top-0 left-0 h-full w-1 bg-success" />}
      <VoteBox count={a._count.votes} className="mt-0.5" />
      <div
        className={`hidden w-px shrink-0 self-stretch sm:block ${accepted ? "bg-[#d1fae5]" : "bg-divider"}`}
      />

      <div className="min-w-0 flex-1">
        {accepted ? (
          <>
            <AcceptedBadge className="bg-white" />
            <div className="question-body mt-3">{a.body}</div>
            <div className="mt-5">
              <AuthorMeta answer={a} />
            </div>
          </>
        ) : (
          <>
            <AuthorMeta answer={a} />
            <div className="question-body mt-4">{a.body}</div>
            <p className="mt-4 text-[11px] font-medium text-muted-foreground">▲ {a._count.votes} upvote</p>
          </>
        )}
      </div>
    </Card>
  );
}
