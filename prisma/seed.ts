import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { createDatabasePool } from "../src/lib/database";

const pool = createDatabasePool(process.env.DATABASE_URL!);

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(pool),
});

const NOW = Date.now();
const daysAgo = (days: number) => new Date(NOW - days * 24 * 60 * 60 * 1000);

const TAGS = [
  { name: "Struktur Data", slug: "struktur-data", description: "Array, linked list, stack, queue, tree, graph" },
  { name: "Basis Data", slug: "basis-data", description: "SQL, normalisasi, ERD, transaksi" },
  { name: "Pemrograman Web", slug: "pemrograman-web", description: "HTML, CSS, JavaScript, framework web" },
  { name: "Algoritma", slug: "algoritma", description: "Kompleksitas, sorting, searching, rekursi" },
  { name: "Jaringan Komputer", slug: "jaringan-komputer", description: "Model OSI, TCP/IP, routing" },
] as const;

const USERS = [
  { key: "admin", name: "Admin Forum", email: "admin@kampus.test", role: "ADMIN", password: "admin", bio: null },
  { key: "dewi", name: "Dewi Lestari", email: "dewi@kampus.test", role: "ADMIN", password: "admin", bio: "Moderator Forum Kuliah" },
  { key: "budi", name: "Budi Santoso", email: "budi@kampus.test", role: "MAHASISWA", password: "user", bio: "Mahasiswa semester 3" },
  { key: "sari", name: "Sari Wulandari", email: "sari@kampus.test", role: "MAHASISWA", password: "user", bio: "Asisten praktikum" },
  { key: "rina", name: "Rina Kusuma", email: "rina@kampus.test", role: "MAHASISWA", password: "user", bio: "Mahasiswa semester 5 · suka backend dan basis data" },
  { key: "dimas", name: "Dimas Pratama", email: "dimas@kampus.test", role: "MAHASISWA", password: "user", bio: "Mahasiswa semester 4 · suka algoritma" },
  { key: "nadia", name: "Nadia Putri", email: "nadia@kampus.test", role: "MAHASISWA", password: "user", bio: "Mahasiswa semester 3 · belajar frontend" },
  { key: "fajar", name: "Fajar Nugroho", email: "fajar@kampus.test", role: "MAHASISWA", password: "user", bio: "Mahasiswa semester 6 · asisten lab jaringan" },
] as const;

type UserKey = (typeof USERS)[number]["key"];
type TagSlug = (typeof TAGS)[number]["slug"];

type SeedAnswer = {
  author: UserKey;
  body: string;
  accepted?: boolean;
  voters?: readonly UserKey[];
  daysAgo: number;
};

type SeedQuestion = {
  title: string;
  body: string;
  author: UserKey;
  tags: readonly TagSlug[];
  voters?: readonly UserKey[];
  daysAgo: number;
  answers: readonly SeedAnswer[];
};

const SAMPLE_TITLE = "Apa beda stack dan queue pada struktur data?";

const QUESTIONS: readonly SeedQuestion[] = [
  {
    title: SAMPLE_TITLE,
    body: "Saya masih bingung kapan harus memakai stack dan kapan memakai queue. Bisa dijelaskan dengan contoh sederhana?",
    author: "budi",
    tags: ["struktur-data"],
    voters: ["sari"],
    daysAgo: 12,
    answers: [
      {
        author: "sari",
        body: "Stack bersifat LIFO (terakhir masuk, pertama keluar), contohnya fitur undo. Queue bersifat FIFO (pertama masuk, pertama keluar), contohnya antrean cetak.",
        accepted: true,
        voters: ["budi"],
        daysAgo: 11,
      },
      {
        author: "rina",
        body: "Tambahan: stack sering dipakai untuk rekursi dan penelusuran DFS, sedangkan queue cocok untuk BFS dan penjadwalan proses.",
        voters: ["admin", "nadia"],
        daysAgo: 10,
      },
    ],
  },
  {
    title: "Cara melakukan normalisasi tabel hingga 3NF?",
    body: `Saya punya tabel nilai mahasiswa yang menyimpan data mahasiswa dan mata kuliah dalam satu tabel.

\`\`\`sql
CREATE TABLE nilai (
  nim VARCHAR(10),
  nama_mhs VARCHAR(100),
  kode_mk VARCHAR(8),
  nama_mk VARCHAR(100),
  nilai CHAR(2)
);
\`\`\`

Bagaimana langkah normalisasi dari 1NF sampai 3NF?`,
    author: "rina",
    tags: ["basis-data"],
    voters: ["dimas", "nadia", "fajar", "sari"],
    daysAgo: 10,
    answers: [
      {
        author: "dimas",
        body: `Pisahkan data agar setiap tabel hanya menyimpan satu entitas:

1. **1NF**: pastikan setiap kolom atomik dan tidak ada kelompok data berulang.
2. **2NF**: pisahkan data mata kuliah (\`kode_mk\`, \`nama_mk\`) ke tabel \`mata_kuliah\` agar tidak bergantung parsial pada \`nim\` dan \`kode_mk\`.
3. **3NF**: pisahkan data mahasiswa (\`nim\`, \`nama_mhs\`) ke tabel \`mahasiswa\` sehingga tidak ada ketergantungan transitif.

Hasilnya: \`mahasiswa(nim, nama_mhs)\`, \`mata_kuliah(kode_mk, nama_mk)\`, dan \`nilai(nim, kode_mk, nilai)\`.`,
        accepted: true,
        voters: ["rina", "nadia", "admin"],
        daysAgo: 9,
      },
      {
        author: "fajar",
        body: "Kuncinya, setiap fakta non-kunci harus bergantung penuh dan hanya pada primary key.",
        voters: ["rina"],
        daysAgo: 8,
      },
    ],
  },
  {
    title: "Kenapa useState di React tidak langsung berubah setelah dipanggil?",
    body: `Saya baru belajar React. Saat tombol diklik, nilai \`count\` yang dicetak di console masih nilai lama.

\`\`\`tsx
function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setCount(count + 1);
    console.log(count);
  };
  return <button onClick={handleClick}>{count}</button>;
}
\`\`\`

Apakah ada cara yang benar?`,
    author: "nadia",
    tags: ["pemrograman-web"],
    voters: ["rina", "dimas", "fajar"],
    daysAgo: 9,
    answers: [
      {
        author: "rina",
        body: `\`setState\` menjadwalkan render ulang, jadi nilai \`count\` pada closure saat itu masih nilai sebelum update. Untuk update yang bergantung pada nilai sebelumnya, gunakan functional update:

\`\`\`tsx
setCount((prev) => prev + 1);
\`\`\`

Jika perlu bereaksi terhadap nilai terbaru, baca di \`useEffect\` dengan dependency \`count\`.`,
        accepted: true,
        voters: ["nadia", "fajar", "dewi"],
        daysAgo: 8,
      },
      {
        author: "sari",
        body: "Nilai state baru terlihat pada render berikutnya. Jangan mencetak nilai lama tepat setelah memanggil setter.",
        daysAgo: 8,
      },
    ],
  },
  {
    title: "Apa perbedaan TCP dan UDP beserta contoh penggunaannya?",
    body: "Kapan sebaiknya memakai TCP dan kapan UDP? Saya sering melihat keduanya disebut di materi jaringan.",
    author: "fajar",
    tags: ["jaringan-komputer"],
    voters: ["nadia", "rina"],
    daysAgo: 8,
    answers: [
      {
        author: "dimas",
        body: "TCP bersifat connection-oriented, menjamin urutan dan pengiriman ulang paket, cocok untuk HTTP, email, dan transfer file. UDP bersifat connectionless dan tidak menjamin pengiriman, tetapi lebih ringan dan cepat, cocok untuk streaming, game online, dan DNS.",
        accepted: true,
        voters: ["fajar", "rina", "nadia"],
        daysAgo: 7,
      },
      {
        author: "sari",
        body: "TCP melakukan three-way handshake sebelum mengirim data, sedangkan UDP langsung mengirim paket.",
        daysAgo: 7,
      },
    ],
  },
  {
    title: "Cara menghitung kompleksitas waktu algoritma rekursif?",
    body: `Misalkan ada fungsi Fibonacci rekursif berikut:

\`\`\`ts
function fib(n: number): number {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}
\`\`\`

Bagaimana cara menentukan kompleksitas waktunya?`,
    author: "dimas",
    tags: ["algoritma"],
    voters: ["rina", "nadia", "fajar"],
    daysAgo: 7,
    answers: [
      {
        author: "nadia",
        body: "Fungsi itu memanggil dirinya dua kali untuk setiap `n`, sehingga jumlah pemanggilan tumbuh eksponensial: **O(2^n)**. Dengan menyimpan hasil di array atau `Map` (memoization), setiap nilai hanya dihitung sekali sehingga menjadi **O(n)**.",
        accepted: true,
        voters: ["dimas", "rina", "admin"],
        daysAgo: 6,
      },
      {
        author: "rina",
        body: "Gambarkan recursion tree-nya, lalu hitung jumlah node per level dan jumlah level.",
        voters: ["dimas"],
        daysAgo: 6,
      },
    ],
  },
  {
    title: "Apa itu index pada MySQL dan kapan sebaiknya dibuat?",
    body: "Saya sering melihat `CREATE INDEX` di migrasi database. Apa fungsinya dan kapan index justru memperlambat?",
    author: "rina",
    tags: ["basis-data"],
    voters: ["dimas", "fajar", "sari"],
    daysAgo: 6,
    answers: [
      {
        author: "fajar",
        body: "Index adalah struktur data (umumnya B-tree) yang mempercepat pencarian baris, seperti daftar isi buku. Buat index pada kolom yang sering dipakai di `WHERE`, `JOIN`, atau `ORDER BY`. Hindari membuat index di semua kolom karena setiap `INSERT`, `UPDATE`, dan `DELETE` harus ikut memperbarui index.",
        accepted: true,
        voters: ["rina", "admin"],
        daysAgo: 5,
      },
    ],
  },
  {
    title: "Kapan harus memakai array vs linked list?",
    body: "Saya masih bingung memilih struktur data untuk menyimpan daftar data. Apa pertimbangan memakai array dibanding linked list?",
    author: "sari",
    tags: ["struktur-data"],
    daysAgo: 6,
    answers: [
      {
        author: "dimas",
        body: "Array menyimpan elemen di memori berurutan sehingga akses berdasarkan indeks O(1), tetapi menyisipkan atau menghapus di tengah O(n). Linked list menyisipkan atau menghapus node O(1) jika posisinya sudah diketahui, tetapi akses ke indeks harus menelusuri node satu per satu O(n).",
        accepted: true,
        voters: ["sari", "rina", "budi"],
        daysAgo: 5,
      },
      {
        author: "rina",
        body: "Untuk data yang jarang berubah dan sering dibaca per indeks, pilih array. Untuk antrean atau data yang sering disisipkan, linked list lebih fleksibel.",
        voters: ["sari"],
        daysAgo: 5,
      },
    ],
  },
  {
    title: "Cara membuat form validasi di Next.js dengan Zod?",
    body: "Saya ingin form di React bisa menampilkan error per kolom dari validasi klien sekaligus validasi server. Apakah schema Zod bisa dipakai di keduanya?",
    author: "nadia",
    tags: ["pemrograman-web"],
    voters: ["rina", "dimas", "fajar", "budi"],
    daysAgo: 5,
    answers: [
      {
        author: "rina",
        body: `Bisa. Buat satu schema di file bersama, misalnya \`profileSchema\`, lalu pakai \`safeParse\` di klien untuk error instan dan di Server Action untuk validasi akhir:

\`\`\`ts
const parsed = profileSchema.safeParse({ name, bio });
if (!parsed.success) {
  return { ok: false, errors: fieldErrors(parsed.error) };
}
\`\`\`

Di form, tampilkan pesan error di bawah field yang bersangkutan.`,
        accepted: true,
        voters: ["nadia", "admin", "dewi"],
        daysAgo: 4,
      },
      {
        author: "dimas",
        body: "Pastikan schema tidak memakai API browser agar bisa dijalankan di server.",
        voters: ["nadia"],
        daysAgo: 4,
      },
    ],
  },
  {
    title: "Bagaimana cara kerja HTTPS dan TLS handshake?",
    body: "Apa yang terjadi ketika browser membuka situs `https://`? Saya ingin paham urutan TLS handshake secara sederhana.",
    author: "fajar",
    tags: ["jaringan-komputer"],
    voters: ["nadia", "rina", "dimas"],
    daysAgo: 5,
    answers: [
      {
        author: "dimas",
        body: "Setelah koneksi TCP terbentuk, client mengirim `ClientHello` berisi daftar cipher suite. Server membalas `ServerHello` beserta sertifikat digitalnya. Client memvalidasi sertifikat, lalu keduanya bertukar kunci untuk membentuk session key. Setelah itu data HTTP dienkripsi.",
        accepted: true,
        voters: ["fajar", "admin"],
        daysAgo: 4,
      },
    ],
  },
  {
    title: "Apa beda eager loading dan lazy loading di Prisma?",
    body: `Di Prisma saya biasa menulis:

\`\`\`ts
const users = await prisma.user.findMany();
const questions = await prisma.question.findMany({ include: { author: true } });
\`\`\`

Apa beda \`include\` (eager loading) dengan lazy loading?`,
    author: "dimas",
    tags: ["basis-data", "pemrograman-web"],
    voters: ["rina", "nadia", "fajar"],
    daysAgo: 4,
    answers: [
      {
        author: "rina",
        body: "`include` adalah eager loading: relasi diambil bersama query utama (Prisma biasanya memakai query tambahan yang di-batch). Lazy loading baru mengambil relasi saat properti relasi diakses. Untuk daftar yang pasti membutuhkan relasi, eager loading lebih mudah diprediksi dan menghindari N+1 query.",
        accepted: true,
        voters: ["dimas", "nadia", "admin"],
        daysAgo: 3,
      },
      {
        author: "nadia",
        body: "Lazy loading berguna jika relasi hanya sesekali dibutuhkan, tetapi harus hati-hati dengan N+1 query.",
        voters: ["dimas"],
        daysAgo: 3,
      },
    ],
  },
  {
    title: "Mengapa bubble sort lambat untuk data besar?",
    body: "Saya mencoba mengurutkan 100.000 angka dengan bubble sort dan programnya sangat lama. Apakah ada penjelasan kompleksitasnya?",
    author: "budi",
    tags: ["algoritma"],
    daysAgo: 4,
    answers: [
      {
        author: "fajar",
        body: "Bubble sort membandingkan pasangan elemen yang berdekatan di dalam dua loop bersarang, sehingga kompleksitas rata-ratanya **O(n²)**. Untuk 100.000 data, jumlah operasi bisa mencapai miliaran. Untuk data besar, gunakan algoritma **O(n log n)** seperti merge sort atau quick sort.",
        accepted: true,
        voters: ["budi", "dimas", "nadia"],
        daysAgo: 3,
      },
    ],
  },
  {
    title: "Cara memilih tipe data yang tepat di SQL?",
    body: "Apakah ada panduan memilih tipe data seperti `INT`, `BIGINT`, `VARCHAR`, `TEXT`, dan `DATETIME` di MySQL?",
    author: "sari",
    tags: ["basis-data"],
    daysAgo: 3,
    answers: [
      {
        author: "nadia",
        body: "Pilih tipe sekecil mungkin yang cukup menampung data. Gunakan `INT` atau `BIGINT` untuk angka, `VARCHAR(n)` untuk teks pendek dengan batas jelas, `TEXT` untuk isi panjang, dan `DATETIME`/`TIMESTAMP` untuk waktu. Konsisten juga saat membuat foreign key.",
        accepted: true,
        voters: ["sari", "rina"],
        daysAgo: 2,
      },
      {
        author: "dimas",
        body: "Untuk uang, jangan pakai `FLOAT`; gunakan `DECIMAL` agar tidak ada error pembulatan.",
        voters: ["sari"],
        daysAgo: 2,
      },
    ],
  },
  {
    title: "Apa saja tips belajar struktur data untuk pemula?",
    body: "Saya baru mulai belajar struktur data dan sering lupa implementasinya. Ada tips urutan belajar yang efektif?",
    author: "fajar",
    tags: ["struktur-data", "algoritma"],
    voters: ["nadia", "rina"],
    daysAgo: 3,
    answers: [
      {
        author: "nadia",
        body: "Mulai dari array dan linked list, lalu stack dan queue, lanjut ke hash table, tree, dan graph. Biasakan mengimplementasikan minimal satu operasi utama dan kerjakan soal bertahap, misalnya dari Easy ke Medium.",
        accepted: true,
        voters: ["fajar", "dimas"],
        daysAgo: 2,
      },
      {
        author: "rina",
        body: "Gambar struktur datanya terlebih dahulu sebelum menulis kode agar alur pointer dan indeksnya jelas.",
        voters: ["fajar"],
        daysAgo: 2,
      },
    ],
  },
  {
    title: "Kenapa CORS error muncul saat fetch dari localhost:3000 ke API lain?",
    body: `Saya mendapat error berikut di browser:

\`\`\`text
Access to fetch at 'http://localhost:4000/api' from origin 'http://localhost:3000' has been blocked by CORS policy
\`\`\`

Bagaimana cara mengatasinya?`,
    author: "nadia",
    tags: ["pemrograman-web", "jaringan-komputer"],
    voters: ["rina", "dimas", "fajar", "budi"],
    daysAgo: 2,
    answers: [
      {
        author: "rina",
        body: "CORS adalah aturan browser yang membatasi request lintas origin. Server API di `localhost:4000` harus mengirim header `Access-Control-Allow-Origin` yang sesuai, misalnya `http://localhost:3000`. Alternatifnya, buat proxy di server Next.js agar request dikirim dari origin yang sama.",
        accepted: true,
        voters: ["nadia", "admin", "dewi"],
        daysAgo: 1,
      },
      {
        author: "fajar",
        body: "Untuk request dengan kredensial atau method non-sederhana, browser juga mengirim preflight `OPTIONS` lebih dulu.",
        voters: ["nadia"],
        daysAgo: 1,
      },
    ],
  },
  {
    title: "Apa itu hash table dan bagaimana cara mengatasi collision?",
    body: "Saya belajar hash table dan membaca istilah collision. Bagaimana cara kerjanya dan apa solusinya?",
    author: "rina",
    tags: ["struktur-data", "algoritma"],
    voters: ["dimas", "fajar", "nadia"],
    daysAgo: 2,
    answers: [
      {
        author: "dimas",
        body: "Hash table memetakan key ke indeks array menggunakan hash function sehingga pencarian rata-rata O(1). Collision terjadi saat dua key masuk ke indeks yang sama. Solusinya bisa separate chaining (simpan linked list di setiap bucket) atau open addressing (cari slot kosong berikutnya).",
        accepted: true,
        voters: ["rina", "nadia", "admin"],
        daysAgo: 1,
      },
      {
        author: "nadia",
        body: "Kualitas hash function dan ukuran tabel memengaruhi jumlah collision.",
        voters: ["rina"],
        daysAgo: 1,
      },
    ],
  },
  {
    title: "Bagaimana cara kerja DNS ketika kita membuka sebuah website?",
    body: "Apa saja langkah yang terjadi mulai dari mengetik domain di browser sampai server tujuan ditemukan?",
    author: "dimas",
    tags: ["jaringan-komputer"],
    voters: ["rina", "nadia", "budi"],
    daysAgo: 1,
    answers: [
      {
        author: "nadia",
        body: "Browser memeriksa cache DNS. Jika belum ada, resolver bertanya ke root server, lalu TLD server, lalu authoritative name server untuk mendapatkan alamat IP. Setelah IP didapat, browser membuka koneksi ke server tersebut.",
        accepted: true,
        voters: ["dimas", "fajar", "admin"],
        daysAgo: 0.5,
      },
      {
        author: "rina",
        body: "Proses ini biasanya di-cache sesuai TTL agar lookup berikutnya lebih cepat.",
        voters: ["dimas"],
        daysAgo: 0.5,
      },
    ],
  },
];

async function ensureQuestionVote(userId: number, questionId: number) {
  const existing = await prisma.vote.findFirst({ where: { userId, questionId } });
  if (!existing) await prisma.vote.create({ data: { userId, questionId } });
}

async function ensureAnswerVote(userId: number, answerId: number) {
  const existing = await prisma.vote.findFirst({ where: { userId, answerId } });
  if (!existing) await prisma.vote.create({ data: { userId, answerId } });
}

async function main() {
  const adminHash = await bcrypt.hash("Admin12345", 10);
  const userHash = await bcrypt.hash("Mahasiswa123", 10);

  const users = {} as Record<UserKey, { id: number }>;
  for (const user of USERS) {
    users[user.key] = await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        name: user.name,
        email: user.email,
        passwordHash: user.password === "admin" ? adminHash : userHash,
        role: user.role,
        bio: user.bio,
      },
      select: { id: true },
    });
  }

  const tagIds = {} as Record<TagSlug, number>;
  for (const tag of TAGS) {
    const saved = await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
      select: { id: true },
    });
    tagIds[tag.slug] = saved.id;
  }

  for (const item of QUESTIONS) {
    const authorId = users[item.author].id;
    let question = await prisma.question.findFirst({
      where: { title: item.title, authorId },
      select: { id: true, acceptedAnswerId: true },
    });

    if (!question) {
      question = await prisma.question.create({
        data: {
          title: item.title,
          body: item.body,
          authorId,
          createdAt: daysAgo(item.daysAgo),
          tags: { create: item.tags.map((slug) => ({ tagId: tagIds[slug] })) },
        },
        select: { id: true, acceptedAnswerId: true },
      });
    }

    for (const answer of item.answers) {
      const answerAuthorId = users[answer.author].id;
      let saved = await prisma.answer.findFirst({
        where: { questionId: question.id, authorId: answerAuthorId },
        select: { id: true },
      });

      if (!saved) {
        saved = await prisma.answer.create({
          data: {
            body: answer.body,
            questionId: question.id,
            authorId: answerAuthorId,
            createdAt: daysAgo(answer.daysAgo),
          },
          select: { id: true },
        });
      }

      if (answer.accepted && !question.acceptedAnswerId) {
        await prisma.question.update({
          where: { id: question.id },
          data: { acceptedAnswerId: saved.id },
        });
        question.acceptedAnswerId = saved.id;
      }

      for (const voter of answer.voters ?? []) {
        await ensureAnswerVote(users[voter].id, saved.id);
      }
    }

    for (const voter of item.voters ?? []) {
      await ensureQuestionVote(users[voter].id, question.id);
    }
  }

  const [userCount, tagCount, questionCount, answerCount, voteCount] = await Promise.all([
    prisma.user.count(),
    prisma.tag.count(),
    prisma.question.count(),
    prisma.answer.count(),
    prisma.vote.count(),
  ]);

  console.log(
    `Seed selesai: ${userCount} pengguna, ${tagCount} tag, ${questionCount} pertanyaan, ${answerCount} jawaban, ${voteCount} vote.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    // Pool dibuat di luar adapter, jadi harus ditutup manual agar proses tidak menggantung.
    await pool.end();
  });