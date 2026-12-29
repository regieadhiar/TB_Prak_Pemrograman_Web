import Link from "next/link";
import type { listQuestions } from "@/lib/queries/questions";
import { formatRelativeTime } from "@/lib/format";
import { AcceptedBadge, Card, TagPill, UserAvatar, VoteBox } from "@/components/ui";

type QuestionListItem = Awaited<ReturnType<typeof listQuestions>>["items"][number];

export function QuestionCard({ question: q }: { question: QuestionListItem }) {
  const time = formatRelativeTime(q.createdAt);
  return (
    <li>
      <Card
        radius="md"
        className="relative flex cursor-pointer gap-3 rounded-[12px] p-3.5 transition hover:border-brand-border hover:shadow-card-hover sm:gap-4 sm:rounded-[14px] sm:p-5 md:p-6"
      >
        <div className="flex w-7 shrink-0 flex-col items-center pt-1 sm:hidden">
          <span className="text-[14px] leading-none font-bold text-foreground">{q._count.votes}</span>
          <span className="mt-1 text-[8.5px] text-muted-foreground">vote</span>
        </div>
        <VoteBox count={q._count.votes} className="mt-0.5 hidden sm:flex" />
        <div className="hidden w-px shrink-0 self-stretch bg-divider sm:block" />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/questions/${q.id}`}
              className="min-w-0 flex-1 pr-8 text-[13.5px] leading-[19px] font-semibold text-foreground transition after:absolute after:inset-0 after:rounded-[12px] after:content-[''] hover:text-primary focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-primary/25 sm:rounded-[14px] sm:pr-0 sm:text-[17px] sm:leading-6 sm:tracking-[-0.2px]"
            >
              {q.title}
            </Link>
            {q.acceptedAnswerId && (
              <AcceptedBadge className="absolute top-3.5 right-3.5 h-5 gap-0 rounded-[6px] px-2 text-[9px] sm:static sm:h-[26px] sm:gap-1.5 sm:rounded-[8px] sm:px-3 sm:text-[11px]">
                <span className="hidden sm:inline">Diterima</span>
              </AcceptedBadge>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[9.5px] sm:hidden">
            <div className="flex flex-wrap gap-1.5">
              {q.tags.map((qt) => (
                <Link key={qt.tagId} href={`/?tag=${qt.tag.slug}`} className="relative z-10">
                  <TagPill className="h-7 rounded-[6px] px-2.5 text-[9.5px]">{qt.tag.name}</TagPill>
                </Link>
              ))}
            </div>
            <span className="text-muted-foreground">
              {q._count.answers} jawaban · {time}
            </span>
          </div>
          <p className="mt-3 text-[9.5px] text-muted-foreground sm:hidden">oleh {q.author.name}</p>

          <div className="mt-3 hidden flex-wrap items-center gap-x-3 gap-y-2 text-[12px] sm:flex">
            <div className="flex flex-wrap gap-1.5">
              {q.tags.map((qt) => (
                <Link key={qt.tagId} href={`/?tag=${qt.tag.slug}`} className="relative z-10">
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
            <span className="text-muted-foreground">· {time}</span>
          </div>
        </div>
      </Card>
    </li>
  );
}
