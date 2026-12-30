import { LoginForm } from "@/components/LoginForm";
import { safeRedirectPath } from "@/lib/redirect";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const safeNext = safeRedirectPath(typeof next === "string" ? next : "");
  return <LoginForm next={safeNext === "/" ? "" : safeNext} />;
}
