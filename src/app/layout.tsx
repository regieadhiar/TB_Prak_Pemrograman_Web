import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/session";
import { SiteShell } from "@/components/SiteShell";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Forum Kuliah",
  description: "Forum tanya jawab dan diskusi mata kuliah",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="id" className={cn("font-sans", inter.variable)}>
      <body className="min-h-screen antialiased">
        <SiteShell user={user}>{children}</SiteShell>
      </body>
    </html>
  );
}
