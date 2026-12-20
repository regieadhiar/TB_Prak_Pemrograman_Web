import Link from "next/link";
import type { listQuestions } from "@/lib/queries/questions";
import { formatRelativeTime } from "@/lib/format";
import { AcceptedBadge, Card, TagPill, UserAvatar, VoteBox } from "@/components/ui";

type QuestionListItem = Awaited<ReturnType<typeof listQuestions>>["items"][number];

export function QuestionCard({ question: q }: { question: QuestionListItem }) {
  return (
    <li>
      <Card
        radius="md"
        className="flex gap-4 p-5 transition hover:border-brand-border hover:shadow-card-hover sm:p-6"
      >
        <VoteBox count={q._count.votes} className="mt-0.5" />
        <div className="hidden w-px shrink-0 self-stretch bg-divider sm:block" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Link
              href={`/questions/${q.id}`}
              className="text-[17px] leading-6 font-semibold tracking-[-0.2px] text-foreground transition hover:text-primary"
            >
              {q.title}
            </Link>
            {q.acceptedAnswerId && <AcceptedBadge />}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px]">
            <div className="flex flex-wrap gap-1.5">
              {q.tags.map((qt) => (
                <Link key={qt.tagId} href={`/?tag=${qt.tag.slug}`}>
                  <TagPill className="transition hover:bg-[#e0e7ff]">{qt.tag.name}</TagPill>
                </Link>
              ))}
            </div>
            <span className="font-medium text-[#475569]">{q._count.answers} jawaban</span>
            <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-slate-300" />
            <span className="inline-flex items-center gap-1.5">
              <UserAvatar name={q.author.name} size="xs" />
              <span className="font-medium text-muted-foreground">{q.author.name}</span>
            </span>
            <span className="text-muted-foreground">· {formatRelativeTime(q.createdAt)}</span>
          </div>
        </div>
      </Card>
    </li>
  );
}
