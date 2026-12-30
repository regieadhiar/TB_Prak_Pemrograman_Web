"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/session";
import { checkRateLimit, clearRateLimit, formatRateLimitWait, recordRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { safeRedirectPath } from "@/lib/redirect";
import { fieldErrors, loginSchema, registerSchema, type FormState } from "@/lib/validation";

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_LIMIT = 5;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { name, email, password } = parsed.data;
  const ip = await getClientIp();
  const limitKey = `register:${ip}`;
  const limit = checkRateLimit(limitKey, REGISTER_LIMIT);
  if (!limit.allowed) {
    return {
      ok: false,
      message: `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${formatRateLimitWait(limit.retryAfterSeconds)}.`,
    };
  }
  recordRateLimit(limitKey, REGISTER_WINDOW_MS);

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return { ok: false, errors: { email: ["Email sudah terdaftar"] } };

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });
  await createSession({ id: user.id, name: user.name, role: user.role });
  redirect(safeRedirectPath(formData.get("next")));
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const { email, password } = parsed.data;
  const ip = await getClientIp();
  const limitKey = `login:${ip}:${email}`;
  const limit = checkRateLimit(limitKey, LOGIN_LIMIT);
  if (!limit.allowed) {
    return {
      ok: false,
      message: `Terlalu banyak percobaan masuk. Coba lagi dalam ${formatRateLimitWait(limit.retryAfterSeconds)}.`,
    };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    recordRateLimit(limitKey, LOGIN_WINDOW_MS);
    return { ok: false, message: "Email atau password salah" };
  }

  clearRateLimit(limitKey);
  await createSession({ id: user.id, name: user.name, role: user.role });
  redirect(safeRedirectPath(formData.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
