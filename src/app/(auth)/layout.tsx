import { prisma } from "@/lib/prisma";
import { AuthShell } from "@/components/AuthShell";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const [questions, contributors, courses] = await Promise.all([
    prisma.question.count(),
    prisma.user.count(),
    prisma.tag.count(),
  ]);

  return (
    <AuthShell stats={{ questions, contributors, courses }}>
      {children}
    </AuthShell>
  );
}
