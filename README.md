# Forum Kuliah - Tanya Jawab & Diskusi Mata Kuliah

Platform diskusi akademik berbasis komunitas. Mahasiswa dapat bertanya, menjawab, memberi upvote, dan menandai jawaban yang diterima.

**Demo:** [forumkuliah.egyadya.my.id](https://forumkuliah.egyadya.my.id) · **Video demo:** [tautan video]

## Fitur

- Register, login, logout dengan sesi JWT di cookie httpOnly
- CRUD pertanyaan dan jawaban
- Pencarian kata kunci, filter tag mata kuliah, paginasi
- Upvote (maksimal 1 suara per pengguna per item)
- Tandai jawaban diterima oleh pembuat pertanyaan
- Hapus konten oleh pemilik atau admin, dengan dialog konfirmasi
- Panel moderasi: kelola pertanyaan, jawaban, pengguna, dan tag (admin)
- Validasi form di klien dan server dengan pesan error per kolom
- Markdown, syntax highlighting, dan poin reputasi

## Tech stack

Next.js 16 (App Router), TypeScript, MySQL, Prisma 7, Tailwind CSS, Zod, bcryptjs, jose.

## Anggota kelompok

| Nama | NIM | Peran |
| --- | --- | --- |
| Regie Adhia Rozabbissalam | 2406031 | Fondasi, auth, profil, reputasi, deployment |
| Rahmat Apandi | 2406006 | Pertanyaan, pencarian, Markdown |
| Adit Ahmad Setiadi | 2406105 | Jawaban, vote, tag, moderasi |

## Prasyarat

- Node.js 22 atau 24 LTS
- MySQL atau MariaDB (Laragon/XAMPP), service sudah menyala

## Instalasi

1. Clone repo dan masuk ke foldernya.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL` dan `SESSION_SECRET`.
4. Buat database kosong bernama `forum_kuliah`.
5. Jalankan `npx prisma migrate dev` lalu `npx prisma db seed`.
6. Jalankan `npm run dev` dan buka http://localhost:3000.

Impor manual tanpa Prisma: gunakan file `database/schema.sql`.

## Akun demo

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

Seed juga mengisi 5 tag, 16 pertanyaan, 29 jawaban, dan 92 vote. Akun ini hanya untuk demo. Ganti atau hapus sebelum deployment publik.

## Skrip

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan mode pengembangan |
| `npm run build` | Build produksi |
| `npm test` | Menjalankan unit test (perhitungan reputasi) |
| `npx prisma migrate dev` | Menjalankan migrasi lokal |
| `npx prisma db seed` | Mengisi data awal |

## Struktur folder

- `prisma/` schema, migrasi, seed
- `database/schema.sql` struktur database dalam SQL
- `docs/` dokumentasi proyek
- `src/app/` halaman dan rute
- `src/actions/` Server Actions (operasi tulis)
- `src/lib/` prisma, session, guard, validasi
- `src/lib/queries/` fungsi pembacaan data (akses database)
- `src/components/` komponen UI

## Dokumentasi

| Dokumen | Isi |
| --- | --- |
| [PRD](docs/PRD.md) | Kebutuhan produk, peran, aturan bisnis, use case |
| [ERD](docs/ERD.md) | Diagram, kamus data, schema Prisma |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Stack, struktur folder, setup, Server Actions, validasi, seed |
| [DESIGN](docs/DESIGN.md) | Rancangan halaman dan wireframe |
| [ROADMAP](docs/ROADMAP.md) | Pembagian tugas, jadwal, Git, pengujian, deployment |
| [TUTORIAL](docs/TUTORIAL.md) | Panduan Git dan alur kerja dari nol: setup repo, branch, commit, push, pull request |

## Deployment

Aplikasi di Vercel, database MySQL online. Isi `DATABASE_URL` dan `SESSION_SECRET` di pengaturan environment, lalu jalankan `npx prisma migrate deploy`. Detail ada di [ROADMAP](docs/ROADMAP.md#7-deployment-nilai-tambah).
