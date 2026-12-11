# ROADMAP - Forum Tanya Jawab

Dokumen terkait: [PRD](PRD.md) · [ERD](ERD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [DESIGN](DESIGN.md) · [README](../README.md)

## 1. Pembagian tugas (3 anggota)

Setiap anggota memegang modul utuh (database, server, dan tampilan), sehingga semua bisa menjelaskan kerja fullstack saat demo.

| Anggota | Modul | Halaman |
| --- | --- | --- |
| Regie Adhia Rozabbissalam | Fondasi, database, autentikasi, profil, reputasi, deployment | Login, Register, Profil |
| Rahmat Apandi | Pertanyaan, pencarian, filter, paginasi, Markdown | Beranda, Form Ajukan, Edit |
| Adit Ahmad Setiadi | Jawaban, upvote, jawaban diterima, tag, moderasi, kelola pengguna | Detail (bagian jawaban), Panel Moderasi |

Halaman Detail dipakai bersama: Anggota 2 membuat bagian pertanyaan, Anggota 3 membuat komponen jawaban dan tombol vote.

## 2. Jadwal 4 minggu

| Minggu | Anggota 1 | Anggota 2 | Anggota 3 | Target bersama |
| --- | --- | --- | --- | --- |
| 1 (10-16 Des) | Repo, Prisma, migrasi, seed, auth, kerangka folder queries dan actions | Layout, komponen dasar, desain Beranda | CRUD tag | Semua bisa menjalankan project dan login |
| 2 (17-23 Des) | Guard akses, proxy, profil | CRUD pertanyaan | CRUD jawaban | Bisa bertanya dan menjawab |
| 3 (24-30 Des) | Reputasi, deployment awal | Pencarian, filter, paginasi, Markdown | Vote, jawaban diterima, moderasi, kelola pengguna | Semua fitur wajib jalan |
| 4 (31 Des-6 Jan) | Deployment final, README | Perbaikan tampilan | Pengujian hak akses | Uji bersama dan rekam demo |

## 3. Checklist per anggota

### Anggota 1 (Regie)

- [ ] Buat repo GitHub dan undang anggota
- [ ] Setup Next.js, Prisma, schema, migrasi, seed (1 admin, 2 mahasiswa, 5 tag)
- [ ] Register, login, logout, session, guard
- [ ] Halaman Profil Kontributor dan perhitungan reputasi
- [ ] Query pengguna (`src/lib/queries/users.ts`) dan aturan folder queries, actions, components
- [ ] Deployment dan README

### Anggota 2

- [ ] Layout, navbar, komponen form dan kartu
- [ ] Query pertanyaan dan tag (`src/lib/queries/questions.ts`, `tags.ts`)
- [ ] Buat, baca, edit, hapus pertanyaan (hapus oleh pemilik atau admin, dengan konfirmasi)
- [ ] Validasi form pertanyaan di klien dan server
- [ ] Beranda dengan pencarian, filter tag, paginasi
- [ ] Editor dan penampil Markdown dengan highlight kode

### Anggota 3

- [ ] CRUD tag
- [ ] Query jawaban dan vote (`src/lib/queries/answers.ts`)
- [ ] CRUD jawaban di halaman detail (hapus oleh pemilik atau admin, dengan konfirmasi)
- [ ] Upvote pertanyaan dan jawaban
- [ ] Tandai jawaban diterima
- [ ] Panel Moderasi dengan tab Pertanyaan, Jawaban, Pengguna, dan Tag
- [ ] Hapus akun oleh admin (bukan akun sendiri dan bukan sesama admin)

## 4. Aturan Git

Branch `main` harus selalu bisa dijalankan; semua pekerjaan masuk lewat pull request. Panduan langkah demi langkah, termasuk setup repo pertama, alur harian, pull request, dan penanganan konflik, ada di [TUTORIAL.md](TUTORIAL.md). Berikut ringkasannya:

- Nama branch: `feat/auth`, `feat/questions`, `feat/answers-vote`.
- Format commit: `feat: tambah upvote jawaban`, `fix: validasi judul`.
- Satu anggota lain meninjau pull request sebelum merge.
- Perubahan `schema.prisma` diumumkan dulu ke grup, agar migrasi tidak bentrok.
- File `.env` tidak di-commit; sediakan `.env.example`.

## 5. Ringkasan skenario pengujian

Pengujian mencakup autentikasi dan hak akses, CRUD pertanyaan dan jawaban (termasuk hapus oleh pemilik dan admin), pencarian dan filter, upvote, jawaban diterima, moderasi dan hapus akun, Markdown, reputasi, validasi klien, dan tampilan responsif. Seluruh skenario ada di bagian 6.

## 6. Test case rinci

Gunakan akun dan data hasil seed. Isi kolom Status dengan Lulus atau Gagal saat pengujian bersama di minggu 4. Kolom Fitur merujuk ke kode kebutuhan di [PRD](PRD.md).

| ID | Fitur | Langkah | Hasil yang diharapkan | Status |
| --- | --- | --- | --- | --- |
| T01 | F01 | Register dengan email budi@kampus.test | Ditolak dengan pesan email sudah terdaftar, tidak ada user baru | - |
| T02 | F01 | Register dengan password "abc123" | Pesan "Password minimal 8 karakter" muncul di klien dan server | - |
| T03 | F01 | Login dengan password salah | Pesan umum "Email atau password salah", tidak membocorkan mana yang salah | - |
| T04 | F01 | Login, lalu logout, lalu buka /questions/new | Cookie sesi terhapus dan diarahkan ke /login | - |
| T05 | F01 | Tamu membuka /questions/new | Diarahkan ke /login | - |
| T06 | F04 | Tamu membuka beranda dan halaman detail | Bisa membaca; klik vote atau kirim jawaban mengarah ke login | - |
| T07 | F02 | Login sebagai Budi, buat pertanyaan valid dengan 2 tag | Tersimpan, diarahkan ke halaman detail, tag tampil | - |
| T08 | F02 | Kirim form dengan judul 5 karakter, lalu tanpa tag, lalu 4 tag | Pesan error per kolom, tidak ada data tersimpan | - |
| T09 | F02 | Budi mengedit pertanyaannya sendiri | Perubahan tersimpan dan waktu update berubah | - |
| T10 | F02 | Login sebagai Sari, buka /questions/[id]/edit milik Budi | Ditolak; kirim Server Action langsung juga ditolak | - |
| T11 | F02 | Budi menghapus pertanyaannya (pertanyaan contoh, yang punya jawaban diterima) dan menyetujui dialog konfirmasi | Berhasil tanpa error; pertanyaan, jawaban, suara, dan relasi tag ikut terhapus | - |
| T12 | F03 | Sari menjawab dengan 5 karakter, lalu 10 karakter atau lebih | Yang pertama ditolak dengan pesan error; yang kedua tampil di daftar jawaban | - |
| T13 | F03 | Budi mengedit atau menghapus jawaban Sari; lalu admin melakukannya | Budi ditolak; admin berhasil | - |
| T14 | F04 | Cari kata "stack" | Pertanyaan contoh muncul (pencocokan di judul atau isi) | - |
| T15 | F04 | Cari kata kunci sambil memilih tag, lalu pilih tag yang tidak cocok | Hanya hasil yang cocok keduanya; tag tidak cocok menampilkan tampilan kosong | - |
| T16 | F04 | Buat 11 pertanyaan, buka halaman 1 dan 2, lalu ?page=999 | Halaman 1 berisi 10 item, halaman 2 sisanya, halaman 999 tidak error | - |
| T17 | F05 | Sari upvote pertanyaan Budi dua kali | Klik pertama menambah, klik kedua membatalkan, jumlah kembali | - |
| T18 | F05 | Budi upvote pertanyaannya sendiri | Ditolak | - |
| T19 | F05 | Kirim dua permintaan upvote hampir bersamaan | Hanya satu baris di tabel votes (dijaga unique index), tidak ada error 500 | - |
| T20 | F06 | Budi menerima jawaban pertama, lalu jawaban kedua | Tanda pindah ke jawaban kedua, tetap hanya satu, jawaban diterima ada paling atas | - |
| T21 | F06 | Sari menerima jawaban di pertanyaan Budi; Budi mengirim answerId milik pertanyaan lain | Keduanya ditolak server | - |
| T22 | F07 | Login sebagai mahasiswa, buka /admin | Ditolak | - |
| T23 | F07 | Admin menghapus pertanyaan dan jawaban milik orang lain | Berhasil, data terkait ikut terhapus | - |
| T24 | F07 | Admin menambah tag baru, tag dengan nama sama, lalu menghapus tag yang dipakai | Tag baru berhasil; duplikat ditolak; tag yang dipakai tidak bisa dihapus | - |
| T25 | F08 | Kirim isi berisi `<script>alert(1)</script>` dan blok kode js | Script tampil sebagai teks atau diabaikan, tidak dijalankan; blok kode berwarna | - |
| T26 | F09 | Buka profil Sari dan Budi setelah seed | Sari 25 (jawaban diterima 15 plus upvote jawaban 10), Budi 5 (upvote pertanyaan) | - |
| T27 | F09 | Budi menerima jawabannya sendiri di pertanyaannya sendiri | Tidak menambah reputasi | - |
| T28 | UI | Buka beranda, detail, form, dan admin di lebar 375 px | Tidak ada scroll horizontal, semua tombol bisa ditekan | - |
| T29 | F10 | Admin menghapus akun mahasiswa yang punya pertanyaan, jawaban, dan suara | Akun dan seluruh kontennya hilang, hitungan di halaman lain ikut turun, tidak ada error | - |
| T30 | F10 | Admin menghapus akunnya sendiri, lalu akun admin lain | Keduanya ditolak dengan pesan jelas | - |
| T31 | F10 | Mahasiswa memanggil aksi hapus akun lewat Server Action langsung | Ditolak, tidak ada data terhapus | - |
| T32 | F03 | Sari menghapus jawabannya sendiri yang sedang berstatus diterima | Berhasil dengan konfirmasi; pertanyaan kembali tanpa jawaban diterima dan jumlah jawaban turun | - |
| T33 | Validasi | Matikan jaringan di DevTools, lalu kirim form pertanyaan kosong | Pesan error per kolom muncul dari validasi klien dan tidak ada permintaan ke server | - |

## 7. Deployment (nilai tambah)

1. Siapkan MySQL online (misalnya TiDB Cloud, Aiven, atau Railway); cek paket gratis yang masih tersedia.
2. Impor repo ke Vercel, isi `DATABASE_URL` dan `SESSION_SECRET`.
3. Atur build command: `prisma generate && next build`.
4. Jalankan `npx prisma migrate deploy` dan seed ke database online.

Vercel tidak bisa mengakses MySQL di Laragon atau XAMPP laptop. Ganti atau hapus akun demo seed sebelum publik.

## 8. Syarat pengumpulan

- [ ] Repo GitHub aktif
- [ ] Folder `prisma/migrations` dan file `database/schema.sql` ikut di-commit
- [ ] README berisi anggota, cara instalasi, dan akun demo
- [ ] Demo aplikasi (video atau presentasi)
- [ ] Tautan deployment

Perintah untuk membuat file `.sql`:

```bash
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output database/schema.sql
```
