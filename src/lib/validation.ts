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
