import Link from "next/link";
import { listQuestions } from "@/lib/queries/questions";
import { listTags } from "@/lib/queries/tags";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ items, pages, total }, tags] = await Promise.all([
    listQuestions({ q: sp.q, tag: sp.tag, page }),
    listTags(),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Pertanyaan Terbaru</h1>
        <Link href="/questions/new" className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
          Ajukan Pertanyaan
        </Link>
      </div>

      <form className="flex flex-wrap gap-2" action="/">
        <input name="q" defaultValue={sp.q ?? ""} placeholder="Cari pertanyaan..." className="rounded border px-3 py-2 text-sm" />
        <select name="tag" defaultValue={sp.tag ?? ""} className="rounded border px-3 py-2 text-sm">
          <option value="">Semua tag</option>
          {tags.map((t) => (
            <option key={t.id} value={t.slug}>{t.name}</option>
          ))}
        </select>
        <button className="rounded border px-3 py-2 text-sm hover:bg-gray-50">Cari</button>
      </form>

      <p className="text-sm text-gray-600">{total} pertanyaan</p>

      <ul className="space-y-3">
        {items.map((q) => (
          <li key={q.id} className="rounded border bg-white p-4">
            <Link href={`/questions/${q.id}`} className="font-medium text-blue-700 hover:underline">
              {q.title}
            </Link>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
              {q.tags.map((qt) => (
                <span key={qt.tagId} className="rounded bg-gray-100 px-2 py-1">{qt.tag.name}</span>
              ))}
              <span>{q._count.answers} jawaban</span>
              <span>{q._count.votes} suara</span>
              <span>oleh {q.author.name}</span>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="rounded border bg-white p-6 text-center text-gray-600">Belum ada pertanyaan.</li>}
      </ul>

      <div className="flex items-center gap-2 text-sm">
        {page > 1 && <Link className="underline" href={{ pathname: "/", query: { q: sp.q, tag: sp.tag, page: page - 1 } }}>Sebelumnya</Link>}
        <span>Halaman {page} dari {pages}</span>
        {page < pages && <Link className="underline" href={{ pathname: "/", query: { q: sp.q, tag: sp.tag, page: page + 1 } }}>Berikutnya</Link>}
      </div>
    </div>
  );
}
