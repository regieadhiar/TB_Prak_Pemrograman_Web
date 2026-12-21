import { Plus } from "lucide-react";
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
  const [{ items, pages, total, page }, tags, contributors] = await Promise.all([
    listQuestions({ q: sp.q, tag: sp.tag, page: Number(sp.page) || 1 }),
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
    <div className="flex flex-col">
      <PageHeader
        className="order-2 mt-2.5 lg:order-1 lg:mt-0"
        title="Diskusi"
        description="Tanya jawab seputar mata kuliah — setiap jawaban terbaik tersimpan dan mudah dicari."
        descriptionClassName="hidden sm:block"
        meta={<p className="text-[11px] leading-[14px] text-muted-foreground">{total} pertanyaan</p>}
        actions={
          <ButtonLink href="/questions/new" size="lg">
            Ajukan pertanyaan
          </ButtonLink>
        }
        actionsClassName="hidden sm:block"
      />

      <div className="order-1 lg:order-2">
        <TagFilter
          tags={tags}
          activeTag={sp.tag}
          buildHref={(tag) => buildQuery({ tag: tag ?? "", page: 1 })}
        />
      </div>

      <div className="order-3 mt-3.5 grid gap-8 sm:mt-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {items.length > 0 ? (
            <ul className="space-y-3 sm:space-y-4">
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

      <ButtonLink
        href="/questions/new"
        size="icon"
        aria-label="Ajukan pertanyaan"
        className="fixed right-4 bottom-8 z-30 size-[52px] rounded-full shadow-[0_10px_24px_rgba(79,70,229,0.4)] sm:hidden"
      >
        <Plus aria-hidden="true" className="size-6" />
      </ButtonLink>
    </div>
  );
}
