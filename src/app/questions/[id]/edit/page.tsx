import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, canModify } from "@/lib/guard";
import { listTags } from "@/lib/queries/tags";
import { PageBreadcrumb, PageHeader } from "@/components/ui";
import { EditQuestionForm } from "@/components/EditQuestionForm";

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();

  const { id } = await params;
  const questionId = Number(id);

  if (!Number.isInteger(questionId) || questionId <= 0) {
    notFound();
  }

  const [question, tags] = await Promise.all([
    prisma.question.findUnique({
      where: { id: questionId },
      select: {
        id: true,
        title: true,
        body: true,
        authorId: true,
        tags: {
          select: {
            tagId: true,
          },
        },
      },
    }),
    listTags(),
  ]);

  if (!question) {
    notFound();
  }

  if (!canModify(user, question.authorId)) {
    notFound();
  }

  return (
    <div>
      <PageBreadcrumb
        items={[
          { label: "Beranda", href: "/" },
          { label: "Pertanyaan", href: `/questions/${question.id}` },
          { label: "Edit" },
        ]}
      />
      <PageHeader
        className="mt-1.5 sm:mt-3"
        title="Edit Pertanyaan"
        description="Perbarui judul, isi, atau tag pertanyaanmu."
      />
      <div className="mt-4 sm:mt-7">
        <EditQuestionForm
          id={question.id}
          title={question.title}
          body={question.body}
          tags={tags.map((tag) => ({
            id: tag.id,
            name: tag.name,
          }))}
          selectedTagIds={question.tags.map((tag) => tag.tagId)}
        />
      </div>
    </div>
  );
}
