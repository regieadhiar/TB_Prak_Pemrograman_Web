import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { listTags } from "@/lib/queries/tags";
import { PageBreadcrumb, PageHeader } from "@/components/ui";
import { QuestionForm } from "@/components/QuestionForm";

export default async function NewQuestionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const tags = await listTags();

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Ajukan Pertanyaan" }]} />
      <PageHeader
        className="mt-1.5 sm:mt-3"
        title="Ajukan Pertanyaan"
        description="Pertanyaan yang jelas akan lebih cepat dijawab. Sertakan kode dan langkah yang sudah dicoba."
      />
      <div className="mt-4 sm:mt-7">
        <QuestionForm tags={tags.map((t) => ({ id: t.id, name: t.name }))} />
      </div>
    </div>
  );
}
