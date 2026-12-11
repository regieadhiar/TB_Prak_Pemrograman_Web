# PRD - Forum Tanya Jawab & Diskusi Mata Kuliah

Product Requirements Document · Dec 10, 2026

Dokumen terkait: [ERD](ERD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [DESIGN](DESIGN.md) · [ROADMAP](ROADMAP.md) · [README](../README.md)

## 1. Ringkasan

Forum tanya jawab akademik tempat mahasiswa bertanya soal teknis perkuliahan dan berbagi solusi. Stack: Next.js (App Router), MySQL, dan Prisma ORM.

## 2. Masalah dan tujuan

Diskusi mata kuliah di grup chat mudah tenggelam dan sulit dicari kembali. Targetnya:

- Setiap pertanyaan tersimpan, berlabel mata kuliah, dan bisa dicari.
- Jawaban terbaik mudah ditemukan lewat upvote dan tanda Diterima.
- Konten yang melanggar aturan bisa ditangani admin.

## 3. Peran pengguna

| Peran | Hak |
| --- | --- |
| Tamu (belum login) | Membaca, mencari, dan memfilter pertanyaan |
| Mahasiswa | Hak tamu, membuat pertanyaan dan jawaban, upvote, edit/hapus milik sendiri, menerima jawaban di pertanyaannya |
| Admin/Moderator | Hak mahasiswa, mengelola tag mata kuliah, edit/hapus konten siapa pun, menghapus akun pengguna |

## 4. Kebutuhan fungsional

| Kode | Fitur | Prioritas | Kriteria selesai |
| --- | --- | --- | --- |
| F01 | Register, login, logout | Wajib | Email unik, password di-hash, sesi bertahan 7 hari |
| F02 | CRUD pertanyaan | Wajib | Judul, isi/kode, 1 sampai 3 tag; edit dan hapus hanya oleh pemilik atau admin, hapus dengan konfirmasi |
| F03 | CRUD jawaban | Wajib | Dikelola di halaman detail pertanyaan; edit dan hapus hanya oleh pemilik atau admin |
| F04 | Pencarian dan filter tag | Wajib | Kata kunci pada judul dan isi, bisa digabung dengan tag |
| F05 | Upvote pertanyaan dan jawaban | Wajib | Maksimal 1 suara per pengguna per item; klik lagi membatalkan |
| F06 | Jawaban Diterima | Wajib | Hanya pembuat pertanyaan; maksimal 1 per pertanyaan |
| F07 | Moderasi dasar dan CRUD tag | Wajib | Panel khusus admin: tinjau, edit, dan hapus pertanyaan dan jawaban; kelola tag |
| F08 | Markdown dan syntax highlighting | Opsional | Blok kode tampil berwarna, HTML mentah tidak dijalankan |
| F09 | Poin reputasi | Opsional | Tampil di profil kontributor |
| F10 | Kelola pengguna oleh admin | Wajib | Admin melihat daftar akun dan menghapus akun pelanggar; konten akun itu ikut terhapus |

### 4.1 Matriks CRUD data utama

Hapus konten oleh pemilik dan admin tersedia pada `questions` dan `answers`. Admin juga dapat menghapus akun pengguna.

| Data | Buat | Baca | Ubah | Hapus |
| --- | --- | --- | --- | --- |
| users | Tamu (register) | Semua (profil publik) | Pemilik akun (nama, bio) | Admin (bukan akun sendiri dan bukan sesama admin) |
| tags | Admin | Semua | Admin | Admin (hanya tag yang tidak dipakai) |
| questions | Mahasiswa | Semua | Pemilik atau admin | Pemilik atau admin |
| answers | Mahasiswa | Semua | Pemilik atau admin | Pemilik atau admin |
| votes | Mahasiswa yang login (upvote) | Jumlah suara tampil ke semua | Tidak ada (suara tidak diubah, hanya dibatalkan) | Pemilik suara (membatalkan upvote); ikut terhapus bila konten atau akunnya dihapus |

## 5. Aturan bisnis

- Pengguna tidak boleh upvote konten miliknya sendiri.
- Akun admin dibuat lewat seed database, bukan lewat form register.
- Pemilik konten dan admin dapat menghapus pertanyaan atau jawaban. Tombol Hapus selalu meminta konfirmasi.
- Menghapus pertanyaan ikut menghapus jawaban, suara, dan relasi tagnya.
- Admin dapat menghapus akun mahasiswa, tetapi tidak akunnya sendiri maupun akun admin lain. Menghapus akun ikut menghapus pertanyaan, jawaban, dan suara milik akun itu.
- Mahasiswa tidak dapat menghapus akunnya sendiri.
- Tag yang masih dipakai pertanyaan tidak bisa dihapus.
- Reputasi: +5 per upvote pertanyaan, +10 per upvote jawaban, +15 per jawaban diterima (bukan di pertanyaan sendiri).

## 6. Kebutuhan non-fungsional

- Validasi input di server (Zod), bukan hanya di browser.
- Semua aksi tulis memeriksa sesi dan kepemilikan di server.
- Tampilan responsif di ponsel dan laptop.
- Daftar pertanyaan dipaginasi, 10 per halaman.
- Konfigurasi koneksi database lewat environment variable (`.env`).
- Kode dipisah menjadi empat lapisan: komponen UI, query pembacaan data (`src/lib/queries/`), Server Actions untuk operasi tulis (`src/actions/`), dan validasi (`src/lib/validation.ts`).
- Validasi dilakukan di klien (umpan balik cepat) dan di server (wajib), dengan pesan error yang informatif.

## 7. Di luar cakupan

Chat realtime, notifikasi, upload gambar, reset password lewat email, dan downvote.

## 8. Use case dan alur pengguna

Alur utama: bertanya, dijawab, di-upvote, lalu satu jawaban diterima.

| Use case | Aktor | Prasyarat | Alur singkat |
| --- | --- | --- | --- |
| Daftar dan masuk | Tamu | Email belum terdaftar | Isi form, akun dibuat, login, diarahkan ke beranda |
| Ajukan pertanyaan | Mahasiswa | Sudah login | Isi judul, isi, tag, simpan, buka halaman detail |
| Cari pertanyaan | Semua | Tidak ada | Ketik kata kunci, pilih tag, lihat hasil |
| Menjawab | Mahasiswa | Sudah login | Buka detail, tulis jawaban, kirim |
| Upvote | Mahasiswa | Bukan konten sendiri | Klik panah, jumlah berubah, klik lagi untuk batal |
| Terima jawaban | Pembuat pertanyaan | Ada jawaban | Klik Terima, jawaban diberi tanda dan pindah ke atas |
| Moderasi | Admin | Login sebagai admin | Buka panel, tinjau konten, edit atau hapus |
| Kelola tag | Admin | Login sebagai admin | Tambah, ubah, atau hapus tag mata kuliah |
| Hapus konten sendiri | Pemilik konten | Konten milik sendiri | Klik Hapus, setujui dialog konfirmasi, konten dan data terkait hilang |
| Kelola pengguna | Admin | Login sebagai admin | Buka tab Pengguna, pilih akun pelanggar, hapus akun setelah konfirmasi |

Jika tamu mencoba aksi tulis, sistem mengarahkannya ke halaman login.

## 9. Kriteria penerimaan

Fitur dianggap selesai bila lulus skenario pengujian terkait di [ROADMAP.md](ROADMAP.md#6-test-case-rinci) dan memenuhi komponen teknis wajib tugas: autentikasi dan otorisasi dengan proteksi rute, CRUD relasional dengan PK/FK, validasi klien dan server, struktur kode rapi dengan `.env`, serta UI responsif.

## 10. Pemetaan ke ketentuan tugas

| Ketentuan tugas | Pemenuhan | Dokumen |
| --- | --- | --- |
| Minimal 2 peran | Mahasiswa dan Admin, ditambah Tamu | PRD bagian 3 |
| Register, login, logout | F01 | PRD, ARCHITECTURE bagian 4 |
| CRUD pertanyaan | F02, termasuk hapus oleh pemilik atau admin | PRD bagian 4.1 |
| CRUD jawaban di halaman detail | F03, termasuk hapus oleh pemilik atau admin | PRD bagian 4.1, DESIGN |
| Pencarian dan filter tag | F04 | ARCHITECTURE bagian 2.1 |
| Upvote maksimal 1 per pengguna per item | F05, unique index di database | ERD |
| Jawaban diterima oleh pembuat pertanyaan | F06 | ARCHITECTURE bagian 5 |
| Moderasi edit dan hapus oleh pemilik atau admin | F02, F03, F07, F10 | PRD bagian 4.1 |
| Markdown, highlight, reputasi (opsional) | F08, F09 | DESIGN bagian 4 |
| CRUD lima data utama | users, tags, questions, answers, votes | PRD bagian 4.1 |
| Autentikasi dan otorisasi dengan proteksi rute | Sesi JWT, `proxy.ts` (middleware di Next.js 16), guard di setiap Server Action | ARCHITECTURE bagian 4 |
| Relasi dengan PK dan FK | 6 tabel, relasi dan aturan hapus | ERD |
| Validasi klien dan server | Satu skema Zod dipakai di keduanya | ARCHITECTURE bagian 6 |
| Struktur kode rapi dan `.env` | Pemisahan components, queries, actions, validation | ARCHITECTURE bagian 2.1 |
| UI responsif | Tailwind CSS, uji lebar 375 px | DESIGN, ROADMAP (T28) |
| Pengumpulan: repo, `.sql`, demo, deployment | Migrasi, `database/schema.sql`, video demo, Vercel | ROADMAP bagian 7 dan 8 |
