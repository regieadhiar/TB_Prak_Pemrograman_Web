import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { listAnswersByQuestion } from "@/lib/queries/answers";
import { deleteQuestion } from "@/actions/question";
import { formatRelativeTime } from "@/lib/format";
import { Button, ButtonLink, EmptyState, PageBreadcrumb, TagPill, VoteBox, cardClass } from "@/components/ui";
import { AnswerCard } from "@/components/AnswerCard";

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

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Pertanyaan" }]} />

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="max-w-[1000px] text-[30px] leading-tight font-bold tracking-[-0.6px] text-foreground">
            {question.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            {question.tags.map((qt) => (
              <Link key={qt.tagId} href={`/?tag=${qt.tag.slug}`}>
                <TagPill className="min-h-[28px] px-3 text-[12px] transition hover:bg-[#e0e7ff]">
                  {qt.tag.name}
                </TagPill>
              </Link>
            ))}
            <p className="text-[12.5px] text-muted-foreground">
              Ditanyakan oleh{" "}
              <Link
                href={`/users/${question.authorId}`}
                className="font-medium text-[#475569] transition hover:text-primary"
              >
                {question.author.name}
              </Link>{" "}
              · {formatRelativeTime(question.createdAt)} · {question._count.votes} vote · {answers.length} jawaban
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="flex shrink-0 items-center gap-2.5">
            <ButtonLink href={`/questions/${question.id}/edit`} variant="subtle" size="sm">
              Edit
            </ButtonLink>
            <form
              action={async () => {
                "use server";
                await deleteQuestion(questionId);
              }}
            >
              <Button type="submit" variant="destructive" size="sm">
                Hapus
              </Button>
            </form>
          </div>
        )}
      </div>

      <article className={cardClass({ radius: "lg", className: "mt-6 flex gap-4 p-5 sm:p-6 lg:p-7" })}>
        <VoteBox count={question._count.votes} className="mt-0.5" />
        <div className="hidden w-px shrink-0 self-stretch bg-divider sm:block" />
        <div className="question-body min-w-0 flex-1">{question.body}</div>
      </article>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[20px] font-bold tracking-[-0.3px] text-foreground">{answers.length} Jawaban</h2>
          {answers.length > 0 && (
            <p className="text-[12px] text-muted-foreground">Diurutkan: Diterima dulu</p>
          )}
        </div>

        <div className="mt-4 space-y-4">
          {answers.map((answer) => (
            <AnswerCard key={answer.id} answer={answer} accepted={question.acceptedAnswerId === answer.id} />
          ))}
          {answers.length === 0 && <EmptyState dashed title="Belum ada jawaban." />}
        </div>
      </section>
    </div>
  );
}
