import { listQuestions, PAGE_SIZE } from "@/lib/queries/questions";
import { listTags } from "@/lib/queries/tags";
import { listTopContributors } from "@/lib/queries/users";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { HomeSidebar } from "@/components/HomeSidebar";
import { Pagination } from "@/components/Pagination";
import { QuestionCard } from "@/components/QuestionCard";
import { TagFilter } from "@/components/TagFilter";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ items, pages, total }, tags, contributors] = await Promise.all([
    listQuestions({ q: sp.q, tag: sp.tag, page }),
    listTags(),
    listTopContributors(),
  ]);

  const popularTags = [...tags]
    .sort((a, b) => b._count.questions - a._count.questions || a.name.localeCompare(b.name))
    .slice(0, 6);

  const buildQuery = (overrides: { q?: string; tag?: string; page?: number }) => {
    const params = new URLSearchParams();
    const q = overrides.q !== undefined ? overrides.q : sp.q;
    const tag = overrides.tag !== undefined ? overrides.tag : sp.tag;
    const nextPage = overrides.page !== undefined ? overrides.page : page;
    if (q) params.set("q", q);
    if (tag) params.set("tag", tag);
    if (nextPage > 1) params.set("page", String(nextPage));
    const query = params.toString();
    return query ? `/?${query}` : "/";
  };

  return (
    <div>
      <PageHeader
        title="Diskusi"
        description="Tanya jawab seputar mata kuliah — setiap jawaban terbaik tersimpan dan mudah dicari."
        actions={
          <ButtonLink href="/questions/new" size="lg">
            Ajukan pertanyaan
          </ButtonLink>
        }
      />

      <TagFilter
        tags={tags}
        activeTag={sp.tag}
        buildHref={(tag) => buildQuery({ tag: tag ?? "", page: 1 })}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {items.length > 0 ? (
            <ul className="space-y-4">
              {items.map((question) => (
                <QuestionCard key={question.id} question={question} />
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Belum ada pertanyaan yang cocok."
              description="Coba kata kunci atau tag lain, atau mulai diskusi baru."
              action={<ButtonLink href="/questions/new">Ajukan pertanyaan</ButtonLink>}
            />
          )}

          <Pagination
            page={page}
            pages={pages}
            total={total}
            pageSize={PAGE_SIZE}
            buildHref={(nextPage) => buildQuery({ page: nextPage })}
          />
        </div>

        <HomeSidebar
          tags={popularTags}
          contributors={contributors}
          tagHref={(slug) => buildQuery({ tag: slug, page: 1 })}
        />
      </div>
    </div>
  );
}
