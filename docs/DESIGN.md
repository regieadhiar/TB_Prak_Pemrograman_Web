# DESIGN - Forum Tanya Jawab

Dokumen terkait: [PRD](PRD.md) · [ERD](ERD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [ROADMAP](ROADMAP.md) · [README](../README.md)

## 1. Rancangan halaman

Ada lima halaman utama sesuai saran tugas, ditambah login, register, dan edit pertanyaan. Semua halaman memakai navbar yang sama: logo, kotak cari, tombol Tanya, dan menu akun.

| Halaman | Rute | Isi dari atas ke bawah | Akses |
| --- | --- | --- | --- |
| Beranda Diskusi | / | Filter tag, daftar kartu (judul, tag, penulis, jumlah vote dan jawaban), paginasi | Semua |
| Detail Pertanyaan | /questions/[id] | Pertanyaan, tombol vote, jawaban diterima paling atas, jawaban lain urut vote, form jawab | Semua |
| Form Ajukan | /questions/new | Judul, editor isi dengan pratinjau, pilihan tag, tombol Kirim | Login |
| Edit Pertanyaan | /questions/[id]/edit | Form yang sama, sudah terisi | Pemilik atau admin |
| Profil Kontributor | /users/[id] | Nama, bio, reputasi, daftar pertanyaan dan jawaban | Semua |
| Panel Moderasi | /admin | Tab Pertanyaan, Jawaban, Pengguna, Tag; tombol edit dan hapus | Admin |
| Login dan Register | /login, /register | Form dan pesan kesalahan | Tamu |

## 2. Prinsip UI/UX

- Setiap daftar punya tampilan kosong.
- Setiap form menampilkan pesan error di bawah kolom yang bermasalah. Pesan muncul dari validasi klien (Zod) saat tombol kirim ditekan, dan dari server bila lolos klien tetapi ditolak server.
- Tombol Hapus selalu meminta konfirmasi lewat dialog yang menyebut dampaknya. Tombol Hapus pertanyaan dan jawaban tampil bagi pemilik konten dan admin (halaman detail dan Panel Moderasi); tombol Hapus akun hanya ada di Panel Moderasi.
- Tombol yang tidak boleh dipakai pengguna (misalnya vote konten sendiri) dinonaktifkan atau disembunyikan, tetapi server tetap menolaknya.
- Tailwind CSS dengan satu set komponen yang dipakai ulang: tombol, kartu, input, badge tag, dialog konfirmasi, paginasi.
- Responsif: di layar ponsel, kotak cari pindah ke bawah navbar, filter tag menjadi baris yang bisa digeser horizontal, dan kartu tampil satu kolom. Tidak boleh ada scroll horizontal pada lebar 375 px.

## 3. Wireframe

Sketsa berikut berupa teks dan bersifat panduan tata letak, bukan desain final.

### Navbar (semua halaman)

```text
+------------------------------------------------------------------+
| [Logo] Forum Kuliah | [ Cari pertanyaan...      ] | [+ Tanya] [Budi v] |
+------------------------------------------------------------------+
  Menu akun: Profil saya | Panel Moderasi (admin) | Keluar
  Tamu melihat: [Masuk] [Daftar]
```

### Beranda Diskusi (/)

```text
[Navbar]
Filter: (Semua) (Struktur Data) (Basis Data) (Pemrograman Web) ...
+------------------------------------------------------------------+
| [ ^ 12 ]  Apa beda stack dan queue pada struktur data?  [Diterima] |
| [3 jawaban]  [struktur-data]                                       |
|           oleh Budi Santoso · 2 jam lalu                           |
+------------------------------------------------------------------+
| [ ^ 4 ]   Cara normalisasi tabel ke 3NF?                           |
| [0 jawaban]  [basis-data]                                          |
|           oleh Sari Wulandari · kemarin                            |
+------------------------------------------------------------------+
        < Sebelumnya   1  2  3   Berikutnya >

Kosong: "Belum ada pertanyaan yang cocok." + tombol [Ajukan pertanyaan]
```

### Detail Pertanyaan (/questions/[id])

```text
[Navbar]
Apa beda stack dan queue pada struktur data?
[struktur-data]   oleh Budi · 2 jam lalu      [Edit] [Hapus]
+------------------------------------------------------------------+
| [^ 12]  Isi pertanyaan (Markdown, blok kode berwarna)              |
+------------------------------------------------------------------+
3 Jawaban
+------------------------------------------------------------------+
| [^ 8]  [v Diterima]  Jawaban Sari ...                              |
+------------------------------------------------------------------+
| [^ 2]  [Terima]      Jawaban lain ...         [Edit] [Hapus]       |
+------------------------------------------------------------------+
Jawaban Anda:
[ editor Markdown + pratinjau          ]   [Kirim jawaban]
Tamu: "Masuk untuk menjawab" + tombol [Masuk]
```

Tombol [Terima] hanya muncul bagi pembuat pertanyaan. Tombol [Edit] dan [Hapus] hanya muncul bagi pemilik konten atau admin. Panah vote nonaktif pada konten milik sendiri. Jawaban diterima selalu di paling atas, sisanya urut jumlah vote.

### Form Ajukan / Edit Pertanyaan (/questions/new, /questions/[id]/edit)

```text
[Navbar]
Ajukan Pertanyaan
Judul        [____________________________]  (10-200 karakter)
Isi masalah  [ Tulis | Pratinjau ]
             [                              ]
             [                              ]  (min. 20 karakter)
Tag          [Struktur Data x] [+ pilih tag]   (1 sampai 3)
             [Batal]  [Kirim]
Pesan error tampil merah di bawah setiap kolom.
```

### Profil Kontributor (/users/[id])

```text
[Navbar]
(Avatar)  Sari Wulandari            Reputasi: 25
          Asisten praktikum         [Edit profil] (hanya pemilik)
[ Pertanyaan (3) | Jawaban (7) ]
- Apa beda stack dan queue ...   ^12   struktur-data
- Cara kerja binary search ...   ^4    algoritma
```

### Panel Moderasi (/admin)

```text
[Navbar]
Panel Moderasi
[ Pertanyaan | Jawaban | Pengguna | Tag ]
| ID | Judul / Isi (potongan) | Penulis | Tanggal | Aksi         |
| 1  | Apa beda stack ...     | Budi    | 10 Des  | [Edit][Hapus] |
Tab Tag: [+ Tambah tag]  tabel nama, slug, jumlah dipakai, [Edit][Hapus]
Tab Pengguna: tabel nama, email, peran, jumlah pertanyaan, [Hapus akun]
Akun sendiri dan akun admin lain: tombol Hapus akun tidak tersedia.
Dialog hapus akun: "Akun, 3 pertanyaan, dan 7 jawaban milik Budi akan dihapus permanen."
Tag yang masih dipakai: tombol Hapus nonaktif + keterangan.
Hapus selalu memunculkan dialog konfirmasi.
```

### Login dan Register (/login, /register)

```text
          Masuk                         Daftar
Email    [____________]       Nama     [____________]
Password [____________]       Email    [____________]
         [Masuk]              Password [____________] (min. 8)
Belum punya akun? Daftar      [Daftar]
```

## 4. Markdown dan penyorotan kode (opsional)

- Isi pertanyaan dan jawaban dirender dengan `react-markdown`, `remark-gfm`, dan `rehype-highlight`.
- Editor punya tab Tulis dan Pratinjau.
- HTML mentah tidak dijalankan.
