"use client";

import { useActionState } from "react";
import { login } from "@/actions/auth";
import type { FormState } from "@/lib/validation";
import Link from "next/link";

const initial: FormState = { ok: false };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initial);
  return (
    <div className="mx-auto max-w-md space-y-4 rounded border bg-white p-6">
      <h1 className="text-2xl font-bold">Masuk</h1>
      {state.message && <p role="alert" className="text-sm text-red-600">{state.message}</p>}
      <form action={formAction} className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input name="email" type="email" required className="mt-1 w-full rounded border px-3 py-2" />
          {state.errors?.email && <p className="text-sm text-red-600">{state.errors.email[0]}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input name="password" type="password" required className="mt-1 w-full rounded border px-3 py-2" />
          {state.errors?.password && <p className="text-sm text-red-600">{state.errors.password[0]}</p>}
        </div>
        <button disabled={pending} className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50">
          {pending ? "Memproses..." : "Masuk"}
        </button>
      </form>
      <p className="text-sm">Belum punya akun? <Link href="/register" className="text-blue-700 underline">Daftar</Link></p>
    </div>
  );
}
