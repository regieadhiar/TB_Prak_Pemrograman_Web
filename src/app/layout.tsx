import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logout } from "@/actions/auth";

export const metadata: Metadata = {
  title: "Forum Kuliah",
  description: "Forum tanya jawab dan diskusi mata kuliah",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="id">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <nav className="border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="text-lg font-semibold">Forum Kuliah</Link>
            <div className="flex items-center gap-3 text-sm">
              {user ? (
                <>
                  <Link href={`/users/${user.id}`} className="hover:underline">{user.name}</Link>
                  {user.role === "ADMIN" && <Link href="/admin" className="hover:underline">Admin</Link>}
                  <form action={logout}><button className="rounded border px-3 py-1 hover:bg-gray-50">Logout</button></form>
                </>
              ) : (
                <>
                  <Link href="/login" className="hover:underline">Masuk</Link>
                  <Link href="/register" className="rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">Daftar</Link>
                </>
              )}
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
