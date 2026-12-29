export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase().slice(0, 2);
}

const AVATAR_TONES = [
  "bg-[#EDE9FE] text-[#6D28D9]",
  "bg-[#DBEAFE] text-[#1D4ED8]",
  "bg-[#FEF3C7] text-[#B45309]",
  "bg-[#D1FAE5] text-[#047857]",
  "bg-[#E0E7FF] text-[#3730A3]",
  "bg-[#FCE7F3] text-[#BE185D]",
];

export function avatarTone(key: string | number) {
  const value = String(key);
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function formatMonthYear(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
}

export function formatYear(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  return String(date.getFullYear());
}

export function formatRelativeTime(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "kemarin";
  if (days < 7) return `${days} hari lalu`;

  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
