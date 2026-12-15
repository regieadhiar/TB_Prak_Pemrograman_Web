import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { listTags } from "@/lib/queries/tags";
import { QuestionForm } from "@/components/QuestionForm";

export default async function NewQuestionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const tags = await listTags();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Ajukan Pertanyaan</h1>
      <QuestionForm tags={tags.map((t) => ({ id: t.id, name: t.name }))} />
    </div>
  );
}
