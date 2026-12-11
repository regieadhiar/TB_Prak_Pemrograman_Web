# TUTORIAL - Dari Nol sampai Pull Request

Panduan kerja tim (3 anggota) untuk proyek Forum Kuliah: instalasi alat, setup repo, aturan Git, alur harian, push, pull request, sampai menyelesaikan masalah umum.

Dokumen terkait: [PRD](PRD.md) · [ERD](ERD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [DESIGN](DESIGN.md) · [ROADMAP](ROADMAP.md) · [README](../README.md)

## Peta alur

| Bagian | Dikerjakan oleh | Kapan |
| --- | --- | --- |
| 1. Siapkan alat | Semua anggota | Sekali, di awal |
| 2. Setup repo dan fondasi proyek | Anggota 1 (Regie) | Sekali, minggu 1 |
| 3. Bergabung ke proyek | Anggota 2 dan 3 | Sekali, setelah repo siap |
| 4. Aturan Git tim | Semua anggota | Dibaca sebelum mulai kerja |
| 5. Alur kerja harian | Semua anggota | Setiap kali mengerjakan fitur |
| 6. Pull request dan review | Semua anggota | Setiap fitur selesai |
| 7. Database dan migrasi Prisma | Semua anggota | Setiap `schema.prisma` berubah |
| 8. Konflik dan pemecahan masalah | Semua anggota | Saat dibutuhkan |

---

## 1. Siapkan alat (semua anggota)

Pasang:

- Git (https://git-scm.com)
- Node.js 22 atau 24 LTS
- Laragon atau XAMPP (MySQL/MariaDB)
- VS Code
- Akun GitHub

Cek versi di terminal:

```bash
git --version
node --version
npm --version
```

Atur identitas Git (sekali per komputer). Gunakan nama dan email yang sama dengan akun GitHub agar kontribusi tercatat:

```bash
git config --global user.name "Nama Anda"
git config --global user.email "email@anda.com"
git config --global init.defaultBranch main
git config --global pull.rebase false
```

Pengaturan akhir baris, agar file tidak terlihat berubah semua antara Windows dan macOS/Linux:

```bash
# Windows
git config --global core.autocrlf true
# macOS / Linux
git config --global core.autocrlf input
```

Cara login ke GitHub dari terminal:

- **HTTPS (paling mudah)**: pakai URL `https://github.com/...`. Git for Windows sudah membawa Git Credential Manager, yang membuka jendela login browser saat pertama kali push. Jangan memakai password akun; GitHub meminta login browser atau personal access token.
- **SSH (opsional)**: buat kunci dengan `ssh-keygen -t ed25519 -C "email@anda.com"`, tambahkan isi file `.pub` di GitHub (Settings, SSH and GPG keys), lalu pakai URL `git@github.com:...`.

---

## 2. Setup repo dan fondasi proyek (Anggota 1 / Regie)

Bagian ini hanya dikerjakan satu orang agar fondasi konsisten.

### 2.1 Buat repo di GitHub

1. Klik New repository, beri nama `forum-kuliah`.
2. Biarkan kosong: jangan centang Add a README, .gitignore, atau license.
3. Undang anggota: Settings, Collaborators, Add people.

### 2.2 Buat proyek Next.js di komputer

Ikuti langkah instalasi di [ARCHITECTURE.md](ARCHITECTURE.md#3-setup): `create-next-app`, pasang Prisma 7 dan paket lain, `prisma init`, buat database `forum_kuliah`, isi `.env`, salin `schema.prisma`, tulis `seed.ts`, lalu migrasi pertama:

```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

`create-next-app` sudah menjalankan `git init` dan membuat satu commit awal, jadi tidak perlu `git init` lagi.

### 2.3 Rapikan `.gitignore`

File `.gitignore` bawaan `create-next-app` mengabaikan semua file `.env*`, termasuk `.env.example` yang justru harus ikut di-commit. Buka `.gitignore` dan pastikan ada baris berikut:

```gitignore
# env
.env*
!.env.example

# Prisma client hasil generate (dibuat ulang oleh tiap anggota)
/src/generated
```

Tambahkan skrip di `package.json` agar client Prisma otomatis dibuat setelah `npm install`:

```json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

Buat `.env.example` (lihat isinya di [ARCHITECTURE.md](ARCHITECTURE.md#envexample)) dan pastikan `.env` tidak muncul di `git status`.

### 2.4 Tambahkan dokumen dan template

Letakkan `README.md` di root dan file dokumentasi di folder `docs/`. Lalu buat template pull request:

```bash
mkdir -p .github
```

Isi `.github/pull_request_template.md`:

```markdown
## Ringkasan
Apa yang diubah dan kenapa (1 sampai 3 kalimat).

## Jenis perubahan
- [ ] Fitur baru
- [ ] Perbaikan bug
- [ ] Dokumentasi
- [ ] Refactor

## Perubahan database
- [ ] Tidak ada
- [ ] Ada perubahan `schema.prisma` + migrasi baru (sudah diumumkan ke grup)

## Cara menguji
1. ...
2. ...

## Checklist
- [ ] `npm run lint` dan `npm run build` lolos
- [ ] Validasi ada di sisi klien dan server
- [ ] Aksi tulis memeriksa sesi dan kepemilikan di server
- [ ] Query database ada di `src/lib/queries/`, bukan di komponen UI
- [ ] Tidak ada `.env`, password, atau token yang ikut di-commit
- [ ] Tampilan dicek di lebar ponsel (375 px)
```

### 2.5 Commit dan push pertama ke main

Ini satu-satunya push langsung ke `main`. Setelah ini semua pekerjaan lewat pull request.

```bash
git status
git add .
git commit -m "chore: setup awal Next.js, Prisma, seed, dan dokumentasi"
git remote add origin https://github.com/USERNAME/forum-kuliah.git
git branch -M main
git push -u origin main
```

Periksa di GitHub bahwa `.env` tidak ada, tetapi `.env.example`, `prisma/migrations`, dan `prisma/seed.ts` ada.

### 2.6 Lindungi branch main

Di GitHub: Settings, Branches (atau Rules, Rulesets), tambahkan aturan untuk `main`:

- Require a pull request before merging
- Require approvals: 1
- Block force pushes

Catatan: pada paket GitHub gratis, proteksi branch di repo privat biasanya tidak tersedia. Jika begitu, jadikan repo publik atau patuhi aturan ini sebagai kesepakatan tim.

### 2.7 Buat file database/schema.sql

Diperlukan untuk pengumpulan tugas (perintah ada di [ERD.md](ERD.md#6-membuat-file-databaseschemasql)). Buat dan commit setelah schema stabil, lalu perbarui setiap kali schema berubah.

### 2.8 Beri tahu anggota lain

Kirim URL repo ke grup. Anggota 2 dan 3 bisa mulai dari bagian 3.

---

## 3. Bergabung ke proyek (Anggota 2 dan 3)

### 3.1 Terima undangan dan clone

Terima undangan kolaborator di email atau notifikasi GitHub, lalu:

```bash
git clone https://github.com/USERNAME/forum-kuliah.git
cd forum-kuliah
code .
```

### 3.2 Pasang dependensi dan atur environment

```bash
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Buka `.env` dan sesuaikan `DATABASE_URL` dengan MySQL di komputer Anda. Isi `SESSION_SECRET` dengan teks acak minimal 32 karakter (`openssl rand -base64 32`). Nilai ini tidak harus sama antar anggota.

### 3.3 Siapkan database lokal

1. Nyalakan MySQL di Laragon atau XAMPP.
2. Buat database kosong `forum_kuliah` (lewat HeidiSQL, phpMyAdmin, atau `CREATE DATABASE forum_kuliah;`).
3. Jalankan:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Buka http://localhost:3000 dan login dengan akun demo di [README](../README.md#akun-demo). Jika berhasil, Anda siap bekerja.

---

## 4. Aturan Git tim

### 4.1 Prinsip utama

1. `main` selalu bisa dijalankan. Jangan merge kode yang belum dites.
2. Tidak ada push langsung ke `main` (kecuali setup awal di bagian 2.5).
3. Satu fitur atau perbaikan, satu branch, satu pull request.
4. Setiap pull request ditinjau minimal satu anggota lain sebelum merge.
5. Jangan pernah commit `.env`, password, token, atau database dump berisi data asli.
6. Jangan `git push --force` ke branch bersama.
7. Perubahan `schema.prisma` diumumkan dulu ke grup (lihat bagian 7).

### 4.2 Penamaan branch

Format: `jenis/deskripsi-singkat`, huruf kecil, kata dipisah tanda hubung.

| Jenis | Dipakai untuk | Contoh |
| --- | --- | --- |
| `feat/` | Fitur baru | `feat/auth`, `feat/questions`, `feat/answers-vote` |
| `fix/` | Perbaikan bug | `fix/validasi-judul` |
| `docs/` | Dokumentasi | `docs/update-readme` |
| `refactor/` | Merapikan kode tanpa ubah perilaku | `refactor/guard-helper` |
| `chore/` | Konfigurasi, dependensi | `chore/update-next` |

Rekomendasi branch per anggota sesuai [ROADMAP](ROADMAP.md): Anggota 1 `feat/auth`, `feat/profile`, `feat/reputation`; Anggota 2 `feat/questions`, `feat/search-filter`, `feat/markdown`; Anggota 3 `feat/tags`, `feat/answers-vote`, `feat/moderation`, `feat/user-management`. Pecah menjadi branch kecil agar mudah ditinjau.

### 4.3 Format commit

Format: `jenis: deskripsi singkat dalam bahasa Indonesia`, huruf kecil, tanpa titik di akhir, maksimal sekitar 72 karakter.

| Jenis | Arti | Contoh |
| --- | --- | --- |
| `feat` | Fitur baru | `feat: tambah upvote jawaban` |
| `fix` | Perbaikan bug | `fix: validasi judul minimal 10 karakter` |
| `docs` | Dokumentasi | `docs: tambah akun demo di README` |
| `style` | Format kode, tanpa ubah logika | `style: rapikan indentasi form` |
| `refactor` | Ubah struktur tanpa ubah perilaku | `refactor: pindah canModify ke guard.ts` |
| `test` | Menambah atau mengubah pengujian | `test: skenario upvote ganda` |
| `chore` | Konfigurasi, dependensi, migrasi | `chore: tambah migrasi tabel votes` |

Aturan commit yang baik:

- Satu commit memuat satu perubahan yang masuk akal. Jangan campur fitur A, perbaikan B, dan format kode dalam satu commit.
- Commit sering, minimal setiap selesai satu bagian kecil yang jalan.
- Hindari pesan seperti `update`, `fix`, `asdf`, atau `revisi`.

### 4.4 Merge dan pembersihan

- Metode merge: **Squash and merge** agar riwayat `main` rapi (satu pull request menjadi satu commit). Judul pull request memakai format commit di atas, misalnya `feat: CRUD pertanyaan`.
- Setelah merge, hapus branch di GitHub (tombol Delete branch) dan di komputer (bagian 5.8).

### 4.5 Yang tidak boleh masuk repo

| Jangan commit | Alasan |
| --- | --- |
| `.env` dan file `.env.*` (kecuali `.env.example`) | Berisi rahasia |
| `node_modules/`, `.next/` | Dibuat ulang otomatis |
| `src/generated/` | Dibuat ulang oleh `prisma generate` |
| Dump database berisi data asli | Privasi |

Jika `.env` terlanjur ter-commit atau ter-push, anggap rahasia itu bocor: ganti `SESSION_SECRET` dan password database, hapus file dari repo (`git rm --cached .env`), commit, dan beri tahu tim.

---

## 5. Alur kerja harian

Alur ini diulang setiap mengerjakan satu fitur.

```text
main (terbaru) -> buat branch -> coding + commit -> push -> pull request
      ^                                                          |
      +---------------- merge, lalu tarik main terbaru <---------+
```

### 5.1 Mulai dari main yang terbaru

```bash
git switch main
git pull origin main
```

Jika `git pull` membawa perubahan pada `package.json` jalankan `npm install`. Jika ada migrasi baru jalankan `npx prisma migrate dev` (bagian 7).

### 5.2 Buat branch fitur

```bash
git switch -c feat/questions
```

Cek branch aktif kapan saja dengan `git branch` (tanda bintang menunjukkan branch aktif).

### 5.3 Coding dan cek perubahan

```bash
git status            # file apa yang berubah
git diff              # isi perubahan yang belum di-stage
```

Jalankan aplikasi (`npm run dev`) dan uji secara manual setiap potongan kecil.

### 5.4 Commit

```bash
git add src/actions/question.ts src/components/QuestionForm.tsx
git commit -m "feat: tambah form ajukan pertanyaan"
```

Lebih aman menambahkan file satu per satu daripada `git add .`, agar file yang tidak sengaja (misalnya `.env`) tidak ikut. Jika memakai `git add .`, selalu cek `git status` sebelum commit.

### 5.5 Push branch

Push pertama untuk branch baru:

```bash
git push -u origin feat/questions
```

Push berikutnya cukup:

```bash
git push
```

### 5.6 Sinkronkan dengan main selama bekerja

Jika pekerjaan Anda berlangsung lebih dari sehari atau dua, tarik perubahan terbaru dari `main` ke branch Anda agar konflik terdeteksi lebih awal:

```bash
git fetch origin
git merge origin/main
```

Jika ada konflik, selesaikan dengan langkah di bagian 8.1, lalu `git push`.

### 5.7 Buka pull request

Lanjut ke bagian 6.

### 5.8 Setelah pull request di-merge

```bash
git switch main
git pull origin main
git branch -d feat/questions      # hapus branch lokal
git fetch --prune                 # bersihkan referensi branch remote yang sudah dihapus
```

Lalu mulai fitur berikutnya dari bagian 5.1.

---

## 6. Pull request dan review

### 6.1 Sebelum membuka pull request

Jalankan di komputer Anda:

```bash
npm run lint
npm run build
```

Periksa checklist berikut:

- [ ] Fitur berjalan sesuai kriteria di [PRD](PRD.md)
- [ ] Validasi ada di klien dan server, pesan error informatif
- [ ] Aksi tulis memeriksa sesi dan kepemilikan di server
- [ ] Query database ada di `src/lib/queries/`, bukan di komponen UI
- [ ] Tidak ada `console.log` sisa atau kode yang dikomentari
- [ ] `git status` bersih dari file yang tidak diinginkan
- [ ] Branch sudah memuat `main` terbaru (bagian 5.6)

### 6.2 Membuka pull request

1. Buka repo di GitHub. Setelah push, muncul tombol **Compare & pull request**; klik.
2. Pastikan base: `main`, compare: branch Anda.
3. Judul memakai format commit, misalnya `feat: CRUD pertanyaan`.
4. Isi template pull request (ringkasan, cara menguji, checklist).
5. Tambahkan reviewer di panel kanan (anggota lain), lalu klik **Create pull request**. Bila belum selesai, pilih **Create draft pull request**.
6. Tambahkan tangkapan layar jika ada perubahan tampilan.

Pull request yang baik berukuran kecil: idealnya di bawah sekitar 400 baris perubahan dan satu tujuan. Pull request besar sulit ditinjau dan rawan konflik.

### 6.3 Peran reviewer

Reviewer meninjau di tab **Files changed** dan, bila perlu, menjalankan branch tersebut di komputernya:

```bash
git fetch origin
git switch feat/questions
npm install
npx prisma migrate dev     # jika ada migrasi baru
npm run dev
```

Yang diperiksa reviewer:

- Kode sesuai kebutuhan dan aturan bisnis
- Pemeriksaan sesi dan kepemilikan ada di server, bukan hanya menyembunyikan tombol
- Validasi Zod lengkap, pesan error jelas
- Tidak ada rahasia, file sampah, atau perubahan di luar tujuan pull request
- Nama dan struktur folder sesuai [ARCHITECTURE](ARCHITECTURE.md): query baca di `src/lib/queries/`, operasi tulis di `src/actions/`
- Tampilan rapi dan responsif

Beri komentar langsung di baris kode. Pilih keputusan: **Comment**, **Approve**, atau **Request changes**. Komentar harus spesifik dan sopan, fokus pada kode, bukan orangnya.

### 6.4 Menanggapi review

1. Perbaiki di branch yang sama, commit, lalu `git push`. Pull request otomatis ikut diperbarui.
2. Balas komentar reviewer dan tandai **Resolve conversation** setelah selesai.
3. Minta review ulang bila perlu.

### 6.5 Merge

Syarat merge: sudah di-approve, tidak ada konflik, `lint` dan `build` lolos. Klik **Squash and merge**, pastikan judul commit mengikuti format, lalu **Delete branch**. Siapa yang menekan tombol merge: pembuat pull request setelah approval, kecuali disepakati lain.

Setelah merge, umumkan di grup jika pull request mengubah schema, dependensi, atau struktur folder, supaya anggota lain menarik `main` dan menjalankan `npm install` atau migrasi.

---

## 7. Database dan migrasi Prisma

Database lokal tiap anggota terpisah, sedangkan struktur database dibagikan lewat folder `prisma/migrations` di Git. Karena itu perubahan schema butuh disiplin ekstra.

### 7.1 Aturan

1. Umumkan di grup sebelum mengubah `schema.prisma` (siapa, tabel apa, kapan).
2. Satu perubahan schema dikerjakan satu orang pada satu waktu.
3. Tarik `main` terbaru dan jalankan `npx prisma migrate dev` sebelum membuat migrasi baru.
4. Beri nama migrasi yang jelas, lalu commit file migrasinya bersama perubahan `schema.prisma`:

```bash
npx prisma migrate dev --name tambah_kolom_bio_users
git add prisma/schema.prisma prisma/migrations
git commit -m "chore: tambah migrasi kolom bio pada users"
```

5. Jangan mengedit atau menghapus folder migrasi yang sudah ada di `main`. Jika ada kesalahan, buat migrasi baru yang memperbaikinya.
6. Perbarui `database/schema.sql` setelah schema berubah (perintah di [ERD](ERD.md#6-membuat-file-databaseschemasql)).
7. Beri tanda di pull request: bagian Perubahan database di template.

### 7.2 Setelah menarik perubahan orang lain

```bash
git switch main
git pull origin main
npm install
npx prisma migrate dev
```

Perintah terakhir menerapkan migrasi baru ke database lokal Anda.

### 7.3 Jika database lokal rusak atau tidak sinkron

Ini menghapus semua data di database lokal, lalu menerapkan ulang migrasi dan seed. Hanya untuk komputer sendiri, tidak pernah untuk database online:

```bash
npx prisma migrate reset
```

### 7.4 Jika dua orang terlanjur mengubah schema

- Jika `schema.prisma` konflik, selesaikan manual (bagian 8.1) dengan menggabungkan kedua perubahan.
- Setelah itu, buat migrasi baru dari hasil gabungan: `npx prisma migrate dev --name gabung_perubahan`.
- Rundingkan di grup sebelum mengubah migrasi yang sudah di-merge.

---

## 8. Konflik dan pemecahan masalah

### 8.1 Menyelesaikan konflik merge

Konflik muncul saat dua orang mengubah baris yang sama. Git menandai file seperti ini:

```text
<<<<<<< HEAD
kode versi Anda
=======
kode versi dari main
>>>>>>> origin/main
```

Langkah:

1. Jalankan `git status` untuk melihat file yang konflik.
2. Buka file di VS Code; pilih **Accept Current**, **Accept Incoming**, atau **Accept Both**, atau edit manual sampai kode benar. Hapus semua penanda `<<<<<<<`, `=======`, `>>>>>>>`.
3. Jalankan aplikasi dan pastikan berfungsi.
4. Selesaikan:

```bash
git add nama-file-yang-konflik
git commit -m "chore: selesaikan konflik dengan main"
git push
```

Jika bingung, batalkan merge dengan `git merge --abort` dan minta bantuan anggota lain.

### 8.2 Masalah umum

| Masalah | Penyebab | Solusi |
| --- | --- | --- |
| `rejected ... non-fast-forward` saat push | Branch remote punya commit yang belum Anda tarik | `git pull origin NAMA-BRANCH`, selesaikan konflik jika ada, lalu `git push` |
| `Your local changes would be overwritten` saat pull atau switch | Ada perubahan belum di-commit | Commit dulu, atau simpan sementara dengan `git stash`, lalu `git stash pop` setelahnya |
| Terlanjur coding di branch `main` | Lupa membuat branch | `git switch -c feat/nama-fitur` (perubahan ikut terbawa), lalu commit di branch baru |
| Salah pesan commit terakhir (belum push) | Typo | `git commit --amend -m "pesan baru"` |
| Ingin membatalkan commit terakhir, perubahan tetap ada | Commit terlalu cepat | `git reset --soft HEAD~1` |
| Ingin membuang perubahan di satu file | Salah edit | `git restore nama-file` (perubahan hilang permanen) |
| `.env` muncul di `git status` | `.gitignore` salah | Perbaiki `.gitignore` (bagian 2.3); bila sudah ter-commit, `git rm --cached .env` |
| Error `Prisma Client` tidak ditemukan | Client belum di-generate | `npx prisma generate` |
| Error koneksi database | MySQL mati atau `DATABASE_URL` salah | Nyalakan Laragon/XAMPP dan cek `.env` |
| Aplikasi error setelah pull | Dependensi atau migrasi baru | `npm install` lalu `npx prisma migrate dev` |
| Perubahan tidak muncul di GitHub | Belum push, atau salah branch | `git status`, `git branch`, `git log --oneline -5`, lalu `git push` |

### 8.3 Perintah yang berbahaya

Gunakan hanya bila paham dampaknya dan nyatakan ke tim terlebih dahulu:

- `git push --force`: menimpa riwayat remote; dilarang di branch bersama.
- `git reset --hard`: membuang semua perubahan lokal tanpa bisa dikembalikan.
- `npx prisma migrate reset`: menghapus seluruh data database lokal.

---

## 9. Ringkasan cepat (cheat sheet)

```bash
# Mulai fitur
git switch main && git pull origin main
git switch -c feat/nama-fitur

# Selama bekerja
git status
git add <file>
git commit -m "feat: deskripsi singkat"
git push -u origin feat/nama-fitur      # push pertama
git push                                # push berikutnya

# Ambil perubahan terbaru dari main ke branch Anda
git fetch origin
git merge origin/main

# Setelah pull request di-merge
git switch main && git pull origin main
git branch -d feat/nama-fitur
git fetch --prune

# Setelah menarik perubahan orang lain
npm install
npx prisma migrate dev
```

## 10. Daftar periksa per tahap

**Anggota 1 (sekali di awal):**

- [ ] Repo dibuat, anggota diundang
- [ ] Proyek, schema, migrasi awal, dan seed jalan
- [ ] `.gitignore` benar, `.env.example` ikut di-commit
- [ ] Template pull request ada di `.github/`
- [ ] Push pertama ke `main`, proteksi branch aktif
- [ ] Tautan repo dikirim ke grup

**Setiap anggota (sekali):**

- [ ] Git terpasang dan identitas diatur
- [ ] Repo di-clone, `npm install` selesai
- [ ] `.env` dibuat dari `.env.example`
- [ ] Database lokal dibuat, migrasi dan seed berhasil
- [ ] Aplikasi berjalan dan login dengan akun demo berhasil

**Setiap fitur:**

- [ ] Mulai dari `main` terbaru, buat branch
- [ ] Commit kecil dan bermakna
- [ ] `npm run lint` dan `npm run build` lolos
- [ ] Pull request dengan template terisi, reviewer ditunjuk
- [ ] Review selesai, di-merge, branch dihapus
- [ ] Anggota lain diberi tahu bila ada perubahan schema atau dependensi
