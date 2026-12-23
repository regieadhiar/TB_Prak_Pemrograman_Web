import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canModify } from "@/lib/guard";
import { getCurrentUser } from "@/lib/session";
import { listAnswersByQuestion } from "@/lib/queries/answers";
import { formatRelativeTime } from "@/lib/format";
import {
  ButtonLink,
  EmptyState,
  PageBreadcrumb,
  TagPill,
  UserAvatar,
  VoteBox,
  cardClass,
} from "@/components/ui";
import { AnswerCard } from "@/components/AnswerCard";
import { AnswerForm } from "@/components/AnswerForm";
import { DeleteQuestionButton } from "@/components/DeleteQuestionButton";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

export const dynamic = "force-dynamic";

export default async function QuestionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const questionId = Number(id);
  if (!Number.isInteger(questionId)) notFound();

  const [question, answers, user] = await Promise.all([
    prisma.question.findUnique({
      where: { id: questionId },
      include: {
        author: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
        _count: { select: { votes: true } },
      },
    }),
    listAnswersByQuestion(questionId),
    getCurrentUser(),
  ]);
  if (!question) notFound();

  const canEdit = user && (user.role === "ADMIN" || user.id === question.authorId);
  const actionButtonClass =
    "max-sm:h-[26px] max-sm:rounded-[7px] max-sm:px-2.5 max-sm:text-[10px] max-sm:font-medium";

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Pertanyaan" }]} />

      <div className="mt-1.5 flex flex-wrap items-start justify-between gap-4 sm:mt-3">
        <div className="min-w-0 flex-1">
          <h1 className="max-w-[1000px] text-[20px] leading-[26px] font-bold tracking-[-0.2px] text-foreground sm:text-[30px] sm:leading-tight sm:tracking-[-0.6px]">
            {question.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2 sm:mt-4 sm:gap-x-3">
            {question.tags.map((qt) => (
              <Link key={qt.tagId} href={`/?tag=${qt.tag.slug}`}>
                <TagPill className="min-h-[28px] rounded-[6px] px-3 text-[10px] transition hover:bg-[#e0e7ff] sm:text-[12px]">
                  {qt.tag.name}
                </TagPill>
              </Link>
            ))}
            <p className="text-[10px] text-muted-foreground sm:text-[12.5px]">
              Ditanyakan oleh{" "}
              <Link
                href={`/users/${question.authorId}`}
                className="font-medium text-[#475569] transition hover:text-primary"
              >
                {question.author.name}
              </Link>{" "}
              · {formatRelativeTime(question.createdAt)} · {question._count.votes} vote · {answers.length} jawaban
            </p>
            {canEdit && (
              <div className="ml-auto flex items-center gap-1.5 sm:hidden">
                <ButtonLink href={`/questions/${question.id}/edit`} variant="subtle" size="sm" className={actionButtonClass}>
                  Edit
                </ButtonLink>
                <DeleteQuestionButton questionId={questionId} className={actionButtonClass} />
              </div>
            )}
          </div>
        </div>

        {canEdit && (
          <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
            <ButtonLink href={`/questions/${question.id}/edit`} variant="subtle" size="sm">
              Edit
            </ButtonLink>
            <DeleteQuestionButton questionId={questionId} />
          </div>
        )}
      </div>

      <article
        className={cardClass({
          radius: "lg",
          className: "mt-3.5 flex flex-col gap-3.5 rounded-[14px] p-3.5 sm:mt-6 sm:flex-row sm:gap-4 sm:rounded-[16px] sm:p-5 lg:p-7",
        })}
      >
        <VoteBox count={question._count.votes} className="mt-0.5 hidden sm:flex" />
        <div className="hidden w-px shrink-0 self-stretch bg-divider sm:block" />
        <div className="min-w-0 flex-1">
          <MarkdownRenderer content={question.body} />
          <div className="mt-4 inline-flex h-7 items-center gap-1.5 rounded-[8px] border border-border bg-muted px-2.5 text-[10.5px] font-semibold text-[#475569] sm:hidden">
            <span aria-hidden="true" className="text-[9px]">▲</span>
            {question._count.votes}
          </div>
          <div className="mt-4 flex items-center gap-2 sm:hidden">
            <UserAvatar name={question.author.name} size="2xs" />
            <div className="min-w-0">
              <Link
                href={`/users/${question.authorId}`}
                className="block truncate text-[11px] font-semibold text-foreground"
              >
                {question.author.name}
              </Link>
              <p className="text-[9.5px] text-muted-foreground">
                Penulis pertanyaan · {formatRelativeTime(question.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </article>

      <section className="mt-7 sm:mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold tracking-[-0.1px] text-foreground sm:text-[20px] sm:font-bold sm:tracking-[-0.3px]">
            {answers.length} Jawaban
          </h2>
          {answers.length > 0 && (
            <p className="hidden text-[12px] text-muted-foreground sm:block">Diurutkan: Diterima dulu</p>
          )}
        </div>

        <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-4">
          {answers.map((answer) => (
            <AnswerCard
              key={answer.id}
              answer={answer}
              accepted={question.acceptedAnswerId === answer.id}
              canEdit={Boolean(user && canModify(user, answer.authorId))}
              canAccept={Boolean(user && user.id === question.authorId)}
            />
          ))}
          {answers.length === 0 && (
            <EmptyState dashed title="Belum ada jawaban." className="max-sm:py-8" />
          )}
        </div>

        {user ? (
          <AnswerForm questionId={question.id} />
        ) : (
          <EmptyState
            dashed
            title="Masuk untuk menjawab"
            description="Masuk terlebih dahulu untuk mengirim jawaban atau membantu berdiskusi."
            action={
              <ButtonLink href="/login" size="md">
                Masuk
              </ButtonLink>
            }
            className="mt-6 max-sm:py-8"
          />
        )}
      </section>
    </div>
  );
}
