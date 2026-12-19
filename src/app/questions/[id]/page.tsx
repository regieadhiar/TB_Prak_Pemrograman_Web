import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { listAnswersByQuestion } from "@/lib/queries/answers";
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

  return (
    <div className="space-y-6">
      <div className="rounded border bg-white p-6">
        <h1 className="text-2xl font-bold">{question.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
          {question.tags.map((qt) => (
            <span key={qt.tagId} className="rounded bg-gray-100 px-2 py-1">{qt.tag.name}</span>
          ))}
          <span>{question._count.votes} suara</span>
          <span>oleh <Link className="underline" href={`/users/${question.authorId}`}>{question.author.name}</Link></span>
        </div>
        <div className="mt-4">
            <MarkdownRenderer content={question.body} />
        </div>
        {canEdit && (
            <div className="mt-4 flex gap-3 text-sm">
              <Link href={`/questions/${question.id}/edit`} className="underline">
                Edit
              </Link>

              <DeleteQuestionButton questionId={questionId} />
            </div>
          )}
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{answers.length} Jawaban</h2>
        {answers.map((a) => (
          <article key={a.id} className={`rounded border bg-white p-4 ${question.acceptedAnswerId === a.id ? "border-green-500" : ""}`}>
            {question.acceptedAnswerId === a.id && <p className="mb-2 text-sm font-medium text-green-700">Jawaban diterima</p>}
            <pre className="whitespace-pre-wrap font-sans text-sm">{a.body}</pre>
            <div className="mt-2 text-xs text-gray-600">
              {a._count.votes} suara · oleh <Link className="underline" href={`/users/${a.authorId}`}>{a.author.name}</Link>
            </div>
          </article>
        ))}
        {answers.length === 0 && <p className="text-sm text-gray-600">Belum ada jawaban.</p>}
      </section>
    </div>
  );
}
