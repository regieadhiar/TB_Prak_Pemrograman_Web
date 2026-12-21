import Link from "next/link";
import type { listAnswersByQuestion } from "@/lib/queries/answers";
import { formatRelativeTime } from "@/lib/format";
import { AcceptedBadge, Card, UserAvatar, VoteBox } from "@/components/ui";
import { cn } from "@/lib/utils";

type AnswerItem = Awaited<ReturnType<typeof listAnswersByQuestion>>[number];

function AuthorMeta({ answer, className }: { answer: AnswerItem; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      <UserAvatar name={answer.author.name} size="author" />
      <div className="min-w-0">
        <Link
          href={`/users/${answer.authorId}`}
          className="text-[10.5px] font-semibold text-foreground transition hover:text-primary sm:text-[13px]"
        >
          {answer.author.name}
        </Link>
        <p className="text-[9px] text-muted-foreground sm:text-[11px]">
          {formatRelativeTime(answer.createdAt)}
        </p>
      </div>
    </div>
  );
}

export function AnswerCard({ answer: a, accepted }: { answer: AnswerItem; accepted: boolean }) {
  return (
    <Card
      radius="lg"
      className={cn(
        "relative flex flex-col gap-3 overflow-hidden rounded-[12px] p-3.5 shadow-none sm:flex-row sm:gap-4 sm:rounded-[16px] sm:p-5 lg:p-6",
        accepted ? "border-success-border bg-success-soft" : "border-border bg-card"
      )}
    >
      {accepted && (
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 hidden h-full w-1 bg-success sm:block"
        />
      )}
      <VoteBox count={a._count.votes} className="mt-0.5 hidden sm:flex" />
      <div
        className={cn(
          "hidden w-px shrink-0 self-stretch sm:block",
          accepted ? "bg-[#d1fae5]" : "bg-divider"
        )}
      />

      <div className="min-w-0 flex-1">
        {accepted ? (
          <>
            <AcceptedBadge className="h-[22px] gap-1 rounded-[6px] bg-white px-2.5 text-[9.5px] sm:h-[26px] sm:gap-1.5 sm:rounded-[8px] sm:px-3 sm:text-[11px]" />
            <div className="answer-body mt-2.5 sm:mt-3">{a.body}</div>
            <AuthorMeta answer={a} className="mt-4 sm:mt-5" />
          </>
        ) : (
          <>
            <AuthorMeta answer={a} className="hidden sm:flex" />
            <div className="answer-body sm:mt-4">{a.body}</div>
            <p className="mt-4 hidden text-[11px] font-medium text-muted-foreground sm:block">
              ▲ {a._count.votes} upvote
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 sm:hidden">
              <span className="inline-flex h-[26px] items-center gap-1.5 rounded-[7px] border border-border bg-muted px-2.5 text-[10px] font-semibold text-[#475569]">
                <span aria-hidden="true" className="text-[8px]">▲</span>
                {a._count.votes}
              </span>
              <span className="text-[9.5px] text-muted-foreground">
                <Link
                  href={`/users/${a.authorId}`}
                  className="font-medium text-foreground transition hover:text-primary"
                >
                  {a.author.name}
                </Link>{" "}
                · {formatRelativeTime(a.createdAt)}
              </span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
