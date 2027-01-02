# ARCHITECTURE - Forum Tanya Jawab

Dokumen terkait: [PRD](PRD.md) · [ERD](ERD.md) · [DESIGN](DESIGN.md) · [ROADMAP](ROADMAP.md) · [README](../README.md)

## 1. Gambaran arsitektur

Satu aplikasi Next.js menangani tampilan dan backend: Server Component membaca data, Server Action menulis data, Prisma menghubungkan ke MySQL.

| Kebutuhan | Pilihan |
| --- | --- |
| Framework | Next.js 16, App Router, TypeScript |
| Database | MySQL atau MariaDB (Laragon/XAMPP) |
| ORM | Prisma 7 dengan @prisma/adapter-mariadb |
| Autentikasi | bcryptjs untuk hash, jose untuk JWT di cookie httpOnly |
| Validasi | Zod |
| Tampilan | Tailwind CSS |
| Markdown | react-markdown, remark-gfm, rehype-highlight |

Wajib pasang `prisma@7`, jangan `prisma@latest`. Saat ini [npm memasang kandidat rilis Prisma 8 secara default](https://www.prisma.io/docs/orm/release-status), sedangkan panduan ini memakai Prisma 7 untuk MySQL.

## 2. Struktur folder

```text
prisma/
  schema.prisma
  seed.ts
  migrations/
database/
  schema.sql
docs/
src/
  app/
    (auth)/login/  register/
    page.tsx                  # Beranda Diskusi
    questions/new/
    questions/[id]/           # Detail dan jawaban
    questions/[id]/edit/
    users/[id]/               # Profil Kontributor
    admin/                    # Panel Moderasi
  actions/                    # operasi tulis: auth.ts question.ts answer.ts vote.ts tag.ts user.ts
  components/                 # komponen UI, tanpa kueri database
  lib/
    prisma.ts  session.ts  guard.ts  validation.ts
    queries/                  # pembacaan data: questions.ts answers.ts users.ts tags.ts
  proxy.ts                    # redirect halaman yang butuh login
```

Next.js 16 memakai `proxy.ts` sebagai pengganti `middleware.ts`. Pemeriksaan hak akses tetap harus diulang di setiap Server Action.

### 2.1 Pemisahan lapisan kode

Tugas meminta komponen UI, logika akses database, dan validasi terpisah. Pembagiannya:

| Lapisan | Lokasi | Tugas | Aturan |
| --- | --- | --- | --- |
| Komponen dan halaman | `src/components`, `src/app` | Menampilkan data dan memanggil query atau action | Tidak boleh ada kueri Prisma langsung |
| Query | `src/lib/queries` | Semua pembacaan data (daftar, detail, pencarian, hitungan, reputasi) | Hanya membaca; mengembalikan data siap tampil |
| Actions | `src/actions` | Semua operasi tulis (buat, ubah, hapus, vote) | Cek sesi, validasi, cek kepemilikan, lalu Prisma |
| Validasi | `src/lib/validation.ts` | Skema Zod | Dipakai klien dan server |

Contoh query pencarian dengan filter tag dan paginasi (`src/lib/queries/questions.ts`):

```ts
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
```

Dipakai di halaman (hanya memanggil query, tanpa Prisma):

```tsx
// src/app/page.tsx
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { items, pages } = await listQuestions({ q: sp.q, tag: sp.tag, page });
  // render daftar dan paginasi
}
```

Pencocokan `contains` pada MySQL tidak membedakan huruf besar dan kecil dengan collation bawaan.

## 3. Setup

Gunakan Node.js 22 atau 24 LTS.

```bash
npx create-next-app@latest forum-kuliah --typescript --app --src-dir --tailwind --no-cache-components
cd forum-kuliah
npm install prisma@7 --save-dev
npm install @prisma/client@7 @prisma/adapter-mariadb@7 mariadb
npm install bcryptjs jose zod react-markdown remark-gfm rehype-highlight
npm install tsx dotenv --save-dev
npx prisma init --datasource-provider mysql
```

Buat database `forum_kuliah`, lalu isi `.env`:

```bash
DATABASE_URL="mysql://root:@localhost:3306/forum_kuliah"
SESSION_SECRET="ganti-dengan-teks-acak-minimal-32-karakter"
```

Salin schema dari [ERD.md](ERD.md#4-prismaschemaprisma). Di file konfigurasi Prisma buatan `init` (nama berawalan `prisma`, berakhiran `.config.ts`), tambahkan `seed: "tsx prisma/seed.ts"` di bagian `migrations`. Lalu jalankan:

```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

### .env.example

File ini di-commit; `.env` tidak.

```bash
# Salin ke .env lalu sesuaikan. Jangan commit file .env.
DATABASE_URL="mysql://root:@localhost:3306/forum_kuliah"
SESSION_SECRET="ganti-dengan-teks-acak-minimal-32-karakter"
```

Buat `SESSION_SECRET` yang kuat dengan `openssl rand -base64 32`.

### src/lib/database.ts

Adapter `@prisma/adapter-mariadb` meneruskan connection string apa adanya ke driver, sehingga parameter `sslaccept`/`sslmode` diabaikan. Akibatnya koneksi ke database yang mewajibkan TLS (TiDB Cloud, PlanetScale) gagal dengan `P2039: pool failed to retrieve a connection from pool`. Karena itu URL diterjemahkan sendiri oleh `src/lib/database.ts`:

```ts
import mariadb, { type Pool, type PoolConfig } from "mariadb";

const VERIFY_MODES = new Set(["strict", "verify-ca", "verify-full", "verify_identity"]);

export function createDatabasePool(connectionString: string): Pool {
  return mariadb.createPool(createDatabaseConfig(connectionString));
}

export function createDatabaseConfig(connectionString: string): PoolConfig {
  const url = new URL(connectionString);
  const mode = (
    url.searchParams.get("sslaccept") ??
    url.searchParams.get("sslmode") ??
    url.searchParams.get("ssl")
  )?.toLowerCase();
  const requiresTls = mode !== undefined && mode !== "disable" && mode !== "false" && mode !== "0";

  const config: PoolConfig = {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, "")) || undefined,
    connectionLimit: 5,
    connectTimeout: 15_000,
    prepareCacheLength: 0,
  };
  if (requiresTls) config.ssl = { rejectUnauthorized: VERIFY_MODES.has(mode) };

  return config;
}
```

Kode lengkapnya (beserta validasi protokol, `connectionLimit`, dan `connectTimeout` dari URL) ada di `src/lib/database.ts`.

Package `mariadb` dikunci di `3.5.4` agar sama persis dengan versi yang dipakai `@prisma/adapter-mariadb`, sehingga tipe `Pool` tidak bentrok dan tidak ada dua salinan driver di `node_modules`.

### src/lib/prisma.ts

```ts
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { createDatabasePool } from "@/lib/database";
import { getDatabaseUrl } from "@/lib/env";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const adapter = new PrismaMariaDb(createDatabasePool(getDatabaseUrl()));

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

`prisma/seed.ts` memakai helper yang sama, jadi perilaku koneksi konsisten antara aplikasi, migrasi, dan seed.

### Koneksi lokal dan cloud

| Lingkungan | `DATABASE_URL` | TLS |
| --- | --- | --- |
| Lokal (XAMPP/FlyEnv/MariaDB) | `mysql://root:@localhost:3306/forum_kuliah` | Tidak aktif |
| Cloud (TiDB Cloud, PlanetScale, Aiven) | `mysql://user:pass@host:4000/forum_kuliah?sslaccept=strict` | Aktif dengan verifikasi sertifikat |

Tanpa parameter SSL, koneksi berjalan plain seperti lokal, sehingga satu file `.env.example` bisa dipakai di dua lingkungan. Untuk cloud yang memakai sertifikat self-signed, ganti menjadi `?sslaccept=accept_invalid_certs`.

Jika koneksi ke MySQL 8 lokal gagal dengan pesan pool timeout, [panduan Prisma dengan MySQL ini](https://villagesql.com/docs/guides/mysql-with-prisma) menyarankan `?allowPublicKeyRetrieval=true` di URL, khusus untuk lokal.

### prisma/seed.ts

Membuat 2 admin, 6 mahasiswa, 5 tag, 16 pertanyaan, 29 jawaban, dan 92 vote. Data contoh mencakup pertanyaan dengan tag berbeda, jawaban diterima, dan upvote. Memakai `upsert` untuk pengguna dan tag, pencarian judul + penulis untuk pertanyaan, serta pengecekan relasi sebelum membuat jawaban dan vote, sehingga aman dijalankan berulang dengan `npx prisma db seed`.

Isi seed:

- **Akun**: 2 admin (`admin@kampus.test`, `dewi@kampus.test`) dan 6 mahasiswa (`budi@`, `sari@`, `rina@`, `dimas@`, `nadia@`, `fajar@kampus.test`).
- **Tag**: Struktur Data, Basis Data, Pemrograman Web, Algoritma, Jaringan Komputer.
- **Konten**: 16 pertanyaan, 29 jawaban, dan 92 vote.
- **Reputasi bawaan**: Sari 25 dan Budi 5 (sesuai skenario T26); Rina, Dimas, Nadia, dan Fajar mengisi daftar kontributor teratas.

Implementasi lengkap ada di `prisma/seed.ts`.

Akun demo hasil seed (hanya untuk lokal; ganti atau hapus sebelum deployment publik):

| Peran | Nama | Email | Password |
| --- | --- | --- | --- |
| Admin | Admin Forum | admin@kampus.test | Admin12345 |
| Admin | Dewi Lestari | dewi@kampus.test | Admin12345 |
| Mahasiswa | Budi Santoso | budi@kampus.test | Mahasiswa123 |
| Mahasiswa | Sari Wulandari | sari@kampus.test | Mahasiswa123 |
| Mahasiswa | Rina Kusuma | rina@kampus.test | Mahasiswa123 |
| Mahasiswa | Dimas Pratama | dimas@kampus.test | Mahasiswa123 |
| Mahasiswa | Nadia Putri | nadia@kampus.test | Mahasiswa123 |
| Mahasiswa | Fajar Nugroho | fajar@kampus.test | Mahasiswa123 |

## 4. Autentikasi dan otorisasi

- Password di-hash dengan bcryptjs.
- Sesi berupa JWT (jose) di cookie httpOnly, berlaku 7 hari.
- `proxy.ts` mengarahkan halaman yang butuh login (`/questions/new`, `/questions/[id]/edit`, `/admin`) ke `/login`.
- Proxy hanya lapisan pertama; setiap Server Action tetap memeriksa sesi dan kepemilikan.

Fungsi bersama (`src/lib/session.ts` dan `src/lib/guard.ts`), dipakai semua anggota:

```ts
getCurrentUser(): Promise<{ id: number; name: string; role: "MAHASISWA" | "ADMIN" } | null>
requireUser()   // redirect ke /login jika belum login
requireAdmin()  // tolak jika bukan admin
canModify(user, authorId) // true jika pemilik atau admin
```

## 5. Spesifikasi API (Server Actions)

Semua aksi tulis memakai Server Actions, sehingga tidak perlu REST API terpisah.

| Aksi | Input | Hak akses | PJ |
| --- | --- | --- | --- |
| register | name, email, password (min. 8) | Tamu | Anggota 1 |
| login | email, password | Tamu | Anggota 1 |
| logout | tidak ada | Login | Anggota 1 |
| updateProfile | name, bio | Pemilik akun | Anggota 1 |
| createQuestion | title (10 sampai 200), body (min. 20), tagIds (1 sampai 3) | Login | Anggota 2 |
| updateQuestion | id, title, body, tagIds | Pemilik atau admin | Anggota 2 |
| deleteQuestion | id | Pemilik atau admin | Anggota 2 |
| createAnswer | questionId, body (min. 10) | Login | Anggota 3 |
| updateAnswer | id, body | Pemilik atau admin | Anggota 3 |
| deleteAnswer | id | Pemilik atau admin | Anggota 3 |
| toggleVote | targetType, targetId | Login, bukan pemilik | Anggota 3 |
| acceptAnswer | questionId, answerId | Pembuat pertanyaan | Anggota 3 |
| createTag, updateTag, deleteTag | name, description | Admin | Anggota 3 |
| deleteUser | id | Admin; tidak boleh akun sendiri atau akun admin lain | Anggota 3 |

Pencarian tidak butuh aksi tulis. Beranda membaca parameter URL, contoh `/?q=pointer&tag=struktur-data&page=2`, lalu memanggil `listQuestions` di `src/lib/queries/`. Semua pembacaan data memakai fungsi query, bukan Server Action.

Setiap aksi mengikuti urutan yang sama: cek sesi, validasi Zod, cek kepemilikan, jalankan Prisma, lalu `revalidatePath`. `acceptAnswer` juga wajib memastikan jawaban itu milik pertanyaan tersebut.

### Contoh aksi hapus

Hapus konten oleh pemilik atau admin memakai `canModify`, sedangkan hapus akun khusus admin. Pada kedua kasus, `accepted_answer_id` dikosongkan lebih dulu dalam satu transaksi agar penghapusan berantai tidak bentrok pada relasi melingkar antara questions dan answers.

```ts
"use server";

export async function deleteQuestion(questionId: number) {
  const user = await requireUser();
  const q = await prisma.question.findUnique({ where: { id: questionId }, select: { authorId: true } });
  if (!q) return { ok: false, message: "Pertanyaan tidak ditemukan" };
  if (!canModify(user, q.authorId)) return { ok: false, message: "Anda tidak berhak menghapus pertanyaan ini" };

  await prisma.$transaction([
    prisma.question.update({ where: { id: questionId }, data: { acceptedAnswerId: null } }),
    prisma.question.delete({ where: { id: questionId } }),
  ]);
  revalidatePath("/");
  redirect("/");
}

export async function deleteAnswer(answerId: number) {
  const user = await requireUser();
  const a = await prisma.answer.findUnique({ where: { id: answerId }, select: { authorId: true, questionId: true } });
  if (!a) return { ok: false, message: "Jawaban tidak ditemukan" };
  if (!canModify(user, a.authorId)) return { ok: false, message: "Anda tidak berhak menghapus jawaban ini" };

  await prisma.answer.delete({ where: { id: answerId } }); // accepted_answer_id otomatis menjadi null
  revalidatePath(`/questions/${a.questionId}`);
  return { ok: true };
}

export async function deleteUser(userId: number) {
  const admin = await requireAdmin();
  if (userId === admin.id) return { ok: false, message: "Tidak dapat menghapus akun sendiri" };

  const target = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!target) return { ok: false, message: "Pengguna tidak ditemukan" };
  if (target.role === "ADMIN") return { ok: false, message: "Akun admin tidak dapat dihapus" };

  await prisma.$transaction([
    prisma.question.updateMany({
      where: { OR: [{ authorId: userId }, { acceptedAnswer: { authorId: userId } }] },
      data: { acceptedAnswerId: null },
    }),
    prisma.user.delete({ where: { id: userId } }), // pertanyaan, jawaban, dan suara ikut terhapus
  ]);
  revalidatePath("/admin");
  return { ok: true };
}
```

Di antarmuka, tombol Hapus membuka dialog konfirmasi yang menyebut dampaknya (misalnya jumlah jawaban atau konten akun yang ikut terhapus). Menyembunyikan tombol tidak cukup; pemeriksaan di server di atas yang menjadi pengaman.

## 6. Validasi (Zod)

Satu file `src/lib/validation.ts` dipakai di klien untuk umpan balik cepat dan di server sebagai pemeriksaan wajib. Contoh untuk Zod 4; batas panjang disamakan dengan kolom di `schema.prisma`.

```ts
import { z } from "zod";

export type FormState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

export const fieldErrors = (error: z.ZodError) => z.flattenError(error).fieldErrors;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama maksimal 100 karakter"),
  email: z.string().trim().toLowerCase().email("Format email tidak valid").max(150, "Email maksimal 150 karakter"),
  // bcrypt hanya membaca 72 byte pertama
  password: z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const profileSchema = z.object({
  name: registerSchema.shape.name,
  bio: z.string().trim().max(255, "Bio maksimal 255 karakter").optional(),
});

const id = z.coerce.number().int().positive();

export const questionSchema = z.object({
  title: z.string().trim().min(10, "Judul minimal 10 karakter").max(200, "Judul maksimal 200 karakter"),
  body: z.string().trim().min(20, "Isi pertanyaan minimal 20 karakter").max(10000, "Isi pertanyaan maksimal 10.000 karakter"),
  tagIds: z
    .array(id)
    .min(1, "Pilih minimal 1 tag")
    .max(3, "Pilih maksimal 3 tag")
    .refine((v) => new Set(v).size === v.length, "Tag tidak boleh duplikat"),
});
export const updateQuestionSchema = questionSchema.extend({ id });

export const answerSchema = z.object({
  questionId: id,
  body: z.string().trim().min(10, "Jawaban minimal 10 karakter").max(10000, "Jawaban maksimal 10.000 karakter"),
});
export const updateAnswerSchema = z.object({ id, body: answerSchema.shape.body });

export const voteSchema = z.object({
  targetType: z.enum(["question", "answer"], "Jenis target tidak valid"),
  targetId: id,
});

export const acceptAnswerSchema = z.object({ questionId: id, answerId: id });

export const tagSchema = z.object({
  name: z.string().trim().min(2, "Nama tag minimal 2 karakter").max(80, "Nama tag maksimal 80 karakter"),
  description: z.string().trim().max(255, "Deskripsi maksimal 255 karakter").optional(),
});

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
```

### Contoh pemakaian di Server Action

```ts
"use server";

export async function createQuestion(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();                      // 1. cek sesi
  const parsed = questionSchema.safeParse({               // 2. validasi
    title: formData.get("title"),
    body: formData.get("body"),
    tagIds: formData.getAll("tagIds"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { title, body, tagIds } = parsed.data;
  const q = await prisma.question.create({                // 4. Prisma
    data: { title, body, authorId: user.id, tags: { create: tagIds.map((tagId) => ({ tagId })) } },
  });
  revalidatePath("/");                                    // 5. segarkan cache
  redirect(`/questions/${q.id}`);
}
```

Untuk aksi yang mengubah atau menghapus data, tambahkan langkah 3 (cek kepemilikan dengan `canModify`) sebelum Prisma dijalankan.

### Validasi di sisi klien

Skema yang sama dipakai di browser sebelum data dikirim, sehingga pengguna langsung melihat pesan per kolom tanpa menunggu server. Validasi server tetap wajib karena kode klien bisa dilewati.

| Lapisan | Alat | Kapan berjalan | Tujuan |
| --- | --- | --- | --- |
| Atribut HTML | `required`, `minLength`, `maxLength`, `type="email"` | Saat mengetik dan mengirim | Petunjuk dasar dan keyboard yang sesuai di ponsel |
| Zod di klien | `schema.safeParse` pada `onSubmit` | Sebelum permintaan ke server | Pesan error informatif per kolom |
| Zod di server | `safeParse` di Server Action | Setiap permintaan | Pengaman yang sebenarnya |

Contoh form pertanyaan (`src/components/QuestionForm.tsx`):

```tsx
"use client";

import { useActionState, useState, type FormEvent } from "react";
import { createQuestion } from "@/actions/question";
import { fieldErrors, questionSchema, type FormState } from "@/lib/validation";

const initial: FormState = { ok: false };

export function QuestionForm({ tags }: { tags: { id: number; name: string }[] }) {
  const [state, formAction, pending] = useActionState(createQuestion, initial);
  const [clientErrors, setClientErrors] = useState<FormState["errors"]>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const result = questionSchema.safeParse({
      title: fd.get("title"),
      body: fd.get("body"),
      tagIds: fd.getAll("tagIds"),
    });
    if (!result.success) {
      e.preventDefault(); // batalkan pengiriman ke server
      setClientErrors(fieldErrors(result.error));
      return;
    }
    setClientErrors({});
  }

  const errors = { ...state.errors, ...clientErrors };

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate>
      <input name="title" required minLength={10} maxLength={200} aria-invalid={!!errors.title} />
      {errors.title && <p role="alert" className="text-sm text-red-600">{errors.title[0]}</p>}

      <textarea name="body" required minLength={20} maxLength={10000} aria-invalid={!!errors.body} />
      {errors.body && <p role="alert" className="text-sm text-red-600">{errors.body[0]}</p>}

      {tags.map((t) => (
        <label key={t.id}><input type="checkbox" name="tagIds" value={t.id} /> {t.name}</label>
      ))}
      {errors.tagIds && <p role="alert" className="text-sm text-red-600">{errors.tagIds[0]}</p>}

      <button disabled={pending}>{pending ? "Mengirim..." : "Kirim"}</button>
    </form>
  );
}
```

`noValidate` mematikan balon pesan bawaan browser agar semua pesan tampil seragam dari Zod. Pola yang sama dipakai untuk form login, register, jawaban, profil, dan tag.

## 7. Keamanan

- Markdown dirender dengan `react-markdown` tanpa HTML mentah, sehingga tag `<script>` tidak dijalankan.
- `.env` tidak di-commit; sediakan `.env.example`.
- Jangan percaya data dari klien: `authorId`, peran, dan kepemilikan selalu diambil dari sesi dan database.
- Pesan error login bersifat umum agar tidak membocorkan email yang terdaftar.
- Per 4 Desember 2026, ada [rilis keamanan Next.js yang dijadwalkan 15 Desember](https://shakewell.agency/blog/nextjs-17-release-date/), jadi perbarui paket `next` setelah tanggal itu.

Langkah deployment ada di [ROADMAP.md](ROADMAP.md#7-deployment-nilai-tambah).
