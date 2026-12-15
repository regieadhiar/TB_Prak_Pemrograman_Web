import { prisma } from "@/lib/prisma";

export const PAGE_SIZE = 10;

export async function listQuestions(params: { q?: string; tag?: string; page: number }) {
  const { q, tag, page } = params;
  const where = {
    ...(q ? { OR: [{ title: { contains: q } }, { body: { contains: q } }] } : {}),
    ...(tag ? { tags: { some: { tag: { slug: tag } } } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.question.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        author: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
        _count: { select: { answers: true, votes: true } },
      },
    }),
    prisma.question.count({ where }),
  ]);

  return { items, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
