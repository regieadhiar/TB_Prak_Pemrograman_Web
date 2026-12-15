import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

const TAGS = [
  { name: "Struktur Data", slug: "struktur-data", description: "Array, linked list, stack, queue, tree, graph" },
  { name: "Basis Data", slug: "basis-data", description: "SQL, normalisasi, ERD, transaksi" },
  { name: "Pemrograman Web", slug: "pemrograman-web", description: "HTML, CSS, JavaScript, framework web" },
  { name: "Algoritma", slug: "algoritma", description: "Kompleksitas, sorting, searching, rekursi" },
  { name: "Jaringan Komputer", slug: "jaringan-komputer", description: "Model OSI, TCP/IP, routing" },
];

const SAMPLE_TITLE = "Apa beda stack dan queue pada struktur data?";

async function main() {
  const adminHash = await bcrypt.hash("Admin12345", 10);
  const userHash = await bcrypt.hash("Mahasiswa123", 10);

  await prisma.user.upsert({
    where: { email: "admin@kampus.test" },
    update: {},
    create: { name: "Admin Forum", email: "admin@kampus.test", passwordHash: adminHash, role: "ADMIN" },
  });
  const budi = await prisma.user.upsert({
    where: { email: "budi@kampus.test" },
    update: {},
    create: { name: "Budi Santoso", email: "budi@kampus.test", passwordHash: userHash, bio: "Mahasiswa semester 3" },
  });
  const sari = await prisma.user.upsert({
    where: { email: "sari@kampus.test" },
    update: {},
    create: { name: "Sari Wulandari", email: "sari@kampus.test", passwordHash: userHash, bio: "Asisten praktikum" },
  });

  for (const t of TAGS) {
    await prisma.tag.upsert({ where: { slug: t.slug }, update: {}, create: t });
  }

  const tag = await prisma.tag.findUniqueOrThrow({ where: { slug: "struktur-data" } });
  const existing = await prisma.question.findFirst({ where: { title: SAMPLE_TITLE } });

  if (!existing) {
    const q = await prisma.question.create({
      data: {
        title: SAMPLE_TITLE,
        body: "Saya masih bingung kapan harus memakai stack dan kapan memakai queue. Bisa dijelaskan dengan contoh sederhana?",
        authorId: budi.id,
        tags: { create: [{ tagId: tag.id }] },
      },
    });
    const a = await prisma.answer.create({
      data: {
        body: "Stack bersifat LIFO (terakhir masuk, pertama keluar), contohnya fitur undo. Queue bersifat FIFO (pertama masuk, pertama keluar), contohnya antrean cetak.",
        questionId: q.id,
        authorId: sari.id,
      },
    });
    await prisma.question.update({ where: { id: q.id }, data: { acceptedAnswerId: a.id } });
    await prisma.vote.create({ data: { userId: sari.id, questionId: q.id } });
    await prisma.vote.create({ data: { userId: budi.id, answerId: a.id } });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
