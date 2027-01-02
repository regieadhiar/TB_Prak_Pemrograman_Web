import mariadb, { type Pool, type PoolConfig } from "mariadb";

/** Nilai `sslaccept`/`sslmode` yang meminta verifikasi sertifikat server. */
const VERIFY_MODES = new Set(["strict", "verify-ca", "verify-full", "verify_identity"]);

/**
 * Membuat pool koneksi `mariadb` dari `DATABASE_URL`.
 *
 * Adapter `@prisma/adapter-mariadb` meneruskan connection string apa adanya ke
 * driver, sehingga parameter `sslaccept`/`sslmode` diabaikan dan koneksi ke
 * database yang mewajibkan TLS (misalnya TiDB Cloud) gagal dengan `P2039`.
 * Pool dibuat di sini lalu diberikan ke adapter:
 *
 * - `sslaccept=strict` (atau `sslmode=verify-full`) → TLS dengan verifikasi sertifikat
 * - `sslaccept=accept_invalid_certs` → TLS tanpa verifikasi
 * - tanpa parameter, atau `sslaccept=disable` → koneksi plain (cocok untuk lokal)
 * - `connectionLimit` (default 5) dan `connectTimeout` dalam detik (default 15)
 */
export function createDatabasePool(connectionString: string): Pool {
  return mariadb.createPool(createDatabaseConfig(connectionString));
}

/** Konfigurasi pool tanpa membuat koneksi, berguna untuk pengujian dan dokumentasi. */
export function createDatabaseConfig(connectionString: string): PoolConfig {
  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error(
      "DATABASE_URL tidak valid. Format: mysql://user:password@host:port/nama_database?sslaccept=strict"
    );
  }

  if (url.protocol !== "mysql:" && url.protocol !== "mariadb:") {
    throw new Error("DATABASE_URL harus memakai protokol mysql:// atau mariadb://.");
  }

  const params = url.searchParams;
  const mode = (params.get("sslaccept") ?? params.get("sslmode") ?? params.get("ssl"))?.toLowerCase();
  const requiresTls = mode !== undefined && mode !== "disable" && mode !== "false" && mode !== "0";

  const connectionLimit = Number(params.get("connectionLimit") ?? params.get("connection_limit") ?? 5);
  const connectTimeout = Number(params.get("connectTimeout") ?? params.get("connect_timeout") ?? 15);

  const config: PoolConfig = {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, "")) || undefined,
    connectionLimit: Number.isFinite(connectionLimit) && connectionLimit > 0 ? connectionLimit : 5,
    connectTimeout: (Number.isFinite(connectTimeout) && connectTimeout > 0 ? connectTimeout : 15) * 1000,
    // Samakan dengan perilaku adapter Prisma: cache prepared statement dimatikan.
    prepareCacheLength: 0,
  };

  if (requiresTls) {
    config.ssl = { rejectUnauthorized: VERIFY_MODES.has(mode) };
  }

  return config;
}
