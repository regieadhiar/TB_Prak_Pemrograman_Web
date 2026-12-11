# ERD & Database - Forum Tanya Jawab

Dokumen terkait: [PRD](PRD.md) · [ARCHITECTURE](ARCHITECTURE.md) · [DESIGN](DESIGN.md) · [ROADMAP](ROADMAP.md) · [README](../README.md)

Database terdiri dari lima data utama (users, tags, questions, answers, votes) ditambah tabel penghubung `question_tags`.

## 1. Diagram ERD

```mermaid
erDiagram
  USERS ||--o{ QUESTIONS : menulis
  USERS ||--o{ ANSWERS : menulis
  USERS ||--o{ VOTES : memberi
  QUESTIONS ||--o{ ANSWERS : memiliki
  QUESTIONS ||--o{ QUESTION_TAGS : berlabel
  TAGS ||--o{ QUESTION_TAGS : dipakai
  QUESTIONS ||--o{ VOTES : menerima
  ANSWERS ||--o{ VOTES : menerima
  ANSWERS |o--o| QUESTIONS : diterima_untuk

  USERS {
    int id PK
    string name
    string email UK
    string password_hash
    enum role "MAHASISWA atau ADMIN"
    string bio
    datetime created_at
  }
  TAGS {
    int id PK
    string name UK
    string slug UK
    string description
  }
  QUESTIONS {
    int id PK
    string title
    text body
    int author_id FK
    int accepted_answer_id FK "unik, boleh kosong"
    datetime created_at
    datetime updated_at
  }
  QUESTION_TAGS {
    int question_id PK, FK
    int tag_id PK, FK
  }
  ANSWERS {
    int id PK
    text body
    int question_id FK
    int author_id FK
    datetime created_at
    datetime updated_at
  }
  VOTES {
    int id PK
    int user_id FK
    int question_id FK "salah satu terisi"
    int answer_id FK "salah satu terisi"
    datetime created_at
  }
```

Diagram ini tampil otomatis di GitHub. Untuk gambar, tempel kodenya ke mermaid.live.

## 2. Kamus data

| Tabel | Kolom | Kunci dan aturan |
| --- | --- | --- |
| users | id, name, email, password_hash, role, bio, created_at | PK id; email unik; role MAHASISWA atau ADMIN |
| tags | id, name, slug, description | PK id; name dan slug unik |
| questions | id, title, body, author_id, accepted_answer_id, created_at, updated_at | FK ke users; accepted_answer_id unik dan boleh kosong |
| question_tags | question_id, tag_id | PK gabungan; FK ke questions dan tags |
| answers | id, body, question_id, author_id, created_at, updated_at | FK ke questions dan users |
| votes | id, user_id, question_id, answer_id, created_at | Unik (user_id, question_id) dan (user_id, answer_id) |

Setiap baris `votes` hanya boleh mengisi salah satu dari `question_id` atau `answer_id`. Aturan ini dijaga di kode server, sedangkan batas satu suara dijaga oleh unique index.

## 3. Relasi dan perilaku hapus

| Relasi | Kardinalitas | Saat induk dihapus |
| --- | --- | --- |
| users ke questions dan answers | 1 ke banyak | Cascade; admin dapat menghapus akun, pertanyaan dan jawaban milik akun itu ikut terhapus |
| users ke votes | 1 ke banyak | Cascade |
| questions ke answers | 1 ke banyak | Cascade |
| questions ke question_tags | 1 ke banyak | Cascade |
| tags ke question_tags | 1 ke banyak | Restrict, sehingga tag yang dipakai tidak bisa dihapus |
| questions dan answers ke votes | 1 ke banyak | Cascade |
| questions.accepted_answer_id ke answers | 1 ke 0 atau 1 | Set null |

Relasi `accepted_answer_id` membuat questions dan answers saling merujuk. Agar penghapusan berantai tidak bentrok, aplikasi mengosongkan `accepted_answer_id` lebih dulu di dalam transaksi sebelum menghapus pertanyaan atau akun (contohnya ada di [ARCHITECTURE](ARCHITECTURE.md#contoh-aksi-hapus)). Hapus akun hanya bisa dilakukan admin, dan tidak berlaku untuk akun admin.

## 4. prisma/schema.prisma

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "mysql"
}

enum Role {
  MAHASISWA
  ADMIN
}

model User {
  id           Int        @id @default(autoincrement())
  name         String     @db.VarChar(100)
  email        String     @unique @db.VarChar(150)
  passwordHash String     @map("password_hash")
  role         Role       @default(MAHASISWA)
  bio          String?    @db.VarChar(255)
  createdAt    DateTime   @default(now()) @map("created_at")
  questions    Question[]
  answers      Answer[]
  votes        Vote[]

  @@map("users")
}

model Tag {
  id          Int           @id @default(autoincrement())
  name        String        @unique @db.VarChar(80)
  slug        String        @unique @db.VarChar(90)
  description String?       @db.VarChar(255)
  questions   QuestionTag[]

  @@map("tags")
}

model Question {
  id               Int           @id @default(autoincrement())
  title            String        @db.VarChar(200)
  body             String        @db.Text
  authorId         Int           @map("author_id")
  acceptedAnswerId Int?          @unique @map("accepted_answer_id")
  createdAt        DateTime      @default(now()) @map("created_at")
  updatedAt        DateTime      @updatedAt @map("updated_at")
  author           User          @relation(fields: [authorId], references: [id], onDelete: Cascade)
  acceptedAnswer   Answer?       @relation("Accepted", fields: [acceptedAnswerId], references: [id], onDelete: SetNull)
  answers          Answer[]      @relation("QuestionAnswers")
  tags             QuestionTag[]
  votes            Vote[]

  @@index([createdAt])
  @@map("questions")
}

model QuestionTag {
  questionId Int      @map("question_id")
  tagId      Int      @map("tag_id")
  question   Question @relation(fields: [questionId], references: [id], onDelete: Cascade)
  tag        Tag      @relation(fields: [tagId], references: [id], onDelete: Restrict)

  @@id([questionId, tagId])
  @@map("question_tags")
}

model Answer {
  id          Int       @id @default(autoincrement())
  body        String    @db.Text
  questionId  Int       @map("question_id")
  authorId    Int       @map("author_id")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  question    Question  @relation("QuestionAnswers", fields: [questionId], references: [id], onDelete: Cascade)
  author      User      @relation(fields: [authorId], references: [id], onDelete: Cascade)
  acceptedFor Question? @relation("Accepted")
  votes       Vote[]

  @@map("answers")
}

model Vote {
  id         Int       @id @default(autoincrement())
  userId     Int       @map("user_id")
  questionId Int?      @map("question_id")
  answerId   Int?      @map("answer_id")
  createdAt  DateTime  @default(now()) @map("created_at")
  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  question   Question? @relation(fields: [questionId], references: [id], onDelete: Cascade)
  answer     Answer?   @relation(fields: [answerId], references: [id], onDelete: Cascade)

  @@unique([userId, questionId])
  @@unique([userId, answerId])
  @@map("votes")
}
```

## 5. CHECK constraint tambahan (opsional)

Prisma tidak bisa menyatakan aturan "salah satu dari question_id atau answer_id". Untuk penjagaan tambahan di level database, tambahkan secara manual di file migrasi (MySQL 8.0.16 ke atas):

```sql
ALTER TABLE votes ADD CONSTRAINT chk_vote_target
  CHECK ((question_id IS NULL) <> (answer_id IS NULL));
```

## 6. Membuat file database/schema.sql

File `.sql` diperlukan untuk pengumpulan tugas:

```bash
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output database/schema.sql
```

Folder `prisma/migrations` dan `database/schema.sql` sama-sama di-commit ke repo. Perubahan `schema.prisma` diumumkan dulu ke grup agar migrasi tidak bentrok.
