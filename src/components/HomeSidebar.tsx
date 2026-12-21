import Link from "next/link";
import { Card, UserAvatar } from "@/components/ui";

const TAG_DOTS = [
  "bg-[#6366f1]",
  "bg-[#0ea5e9]",
  "bg-[#f59e0b]",
  "bg-[#10b981]",
  "bg-[#ef4444]",
  "bg-[#8b5cf6]",
];

export type SidebarTag = {
  id: number;
  name: string;
  slug: string;
  _count: { questions: number };
};

export type SidebarContributor = {
  id: number;
  name: string;
  bio: string | null;
  reputation: number;
};

export function HomeSidebar({
  tags,
  contributors,
  tagHref,
}: {
  tags: SidebarTag[];
  contributors: SidebarContributor[];
  tagHref: (slug: string) => string;
}) {
  return (
    <aside className="hidden space-y-4 lg:block">
      <Card className="p-5">
        <h2 className="text-[15px] font-semibold text-foreground">Tag populer</h2>
        <p className="mt-1 text-[11px] text-muted-foreground">Mata kuliah paling aktif</p>
        <ul className="mt-5 space-y-4">
          {tags.map((tag, index) => (
            <li key={tag.id} className="flex items-center justify-between gap-3">
              <Link
                href={tagHref(tag.slug)}
                className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-[#374151] transition hover:text-primary"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${TAG_DOTS[index % TAG_DOTS.length]}`}
                />
                <span className="truncate">{tag.name}</span>
              </Link>
              <span className="shrink-0 text-right text-[11px] text-muted-foreground">
                {tag._count.questions} pertanyaan
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="text-[15px] font-semibold text-foreground">Kontributor teratas</h2>
        <p className="mt-1 text-[11px] text-muted-foreground">Berdasarkan reputasi</p>
        <ul className="mt-5 space-y-4">
          {contributors.map((contributor) => (
            <li key={contributor.id} className="flex items-center gap-3">
              <UserAvatar name={contributor.name} size="lg" />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/users/${contributor.id}`}
                  className="block truncate text-[12.5px] font-semibold text-[#1f2937] transition hover:text-primary"
                >
                  {contributor.name}
                </Link>
                <p className="truncate text-[10.5px] text-muted-foreground">
                  {contributor.bio || "Mahasiswa"}
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-semibold text-primary">
                {contributor.reputation} rep
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </aside>
  );
}
