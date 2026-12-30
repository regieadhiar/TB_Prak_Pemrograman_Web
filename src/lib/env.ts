const MIN_SECRET_LENGTH = 32;

let sessionSecret: Uint8Array | null = null;

export function getSessionSecret(): Uint8Array {
  if (sessionSecret) return sessionSecret;

  const value = process.env.SESSION_SECRET?.trim();
  if (!value) {
    throw new Error(
      "SESSION_SECRET belum diatur. Salin .env.example menjadi .env lalu isi SESSION_SECRET minimal 32 karakter."
    );
  }
  if (value.length < MIN_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET minimal ${MIN_SECRET_LENGTH} karakter.`);
  }

  sessionSecret = new TextEncoder().encode(value);
  return sessionSecret;
}

export function getDatabaseUrl(): string {
  const value = process.env.DATABASE_URL?.trim();
  if (!value) {
    throw new Error("DATABASE_URL belum diatur. Salin .env.example menjadi .env lalu sesuaikan koneksi MySQL.");
  }
  return value;
}
