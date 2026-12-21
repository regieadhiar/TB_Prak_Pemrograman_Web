
import { prisma } from "@/lib/prisma";

export const PAGE_SIZE = 10;

export async function listQuestions(params: {
  q?: string;
  tag?: string;
  page: number;
}) {
  const { q, tag, page } = params;

  const where = {
    ...(q ? { OR: [{ title: { contains: q } }, { body: { contains: q } }] } : {}),
    ...(tag ? { tags: { some: { tag: { slug: tag } } } } : {}),
  };

  // Menghitung seluruh pertanyaan sesuai pencarian dan filter.
  const total = await prisma.question.count({ where });

  // Menghitung jumlah halaman yang tersedia.
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Memastikan nomor halaman berada dalam batas yang tersedia.
  const currentPage = Math.min(
    Math.max(1, Math.floor(page) || 1),
    pages
  );

  // Mengambil pertanyaan berdasarkan halaman yang sudah diperbaiki.
  const items = await prisma.question.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      author: { select: { id: true, name: true } },
      tags: { include: { tag: true } },
      _count: { select: { answers: true, votes: true } },
    },
  });

  return { items, total, pages, page: currentPage };
}
