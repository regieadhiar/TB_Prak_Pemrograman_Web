const AUTH_PATHS = ["/login", "/register"];

export function safeRedirectPath(value: unknown): string {
  if (typeof value !== "string") return "/";
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return "/";
  if (/[\u0000-\u001f\u007f]/.test(path)) return "/";

  const pathname = path.split(/[?#]/, 1)[0];
  if (AUTH_PATHS.some((authPath) => pathname === authPath || pathname.startsWith(`${authPath}/`))) {
    return "/";
  }
  return path;
}
