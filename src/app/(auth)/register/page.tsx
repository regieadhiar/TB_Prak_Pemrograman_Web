import { RegisterForm } from "@/components/RegisterForm";
import { safeRedirectPath } from "@/lib/redirect";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const safeNext = safeRedirectPath(typeof next === "string" ? next : "");
  return <RegisterForm next={safeNext === "/" ? "" : safeNext} />;
}
