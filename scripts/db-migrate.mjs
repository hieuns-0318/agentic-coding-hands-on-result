/**
 * DB migration + seed runner (psql is not installed → use node-postgres).
 *
 * Reads DATABASE_URL from .env.local, applies every supabase/migrations/*.sql
 * in filename order, then supabase/seed.sql. Each file runs inside its own
 * transaction. All SQL is idempotent, so re-runs are safe.
 *
 *   node scripts/db-migrate.mjs            # migrations + seed
 *   node scripts/db-migrate.mjs --no-seed  # migrations only
 *
 * DATABASE_URL must be the IPv4-reachable *Session pooler* connection string
 * (aws-*.pooler.supabase.com:5432) — the direct db.<ref>.supabase.co host is
 * IPv6-only and unreachable from many networks (incl. WSL2).
 */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvLocal() {
  try {
    for (const line of readFileSync(join(ROOT, ".env.local"), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    /* .env.local optional if vars already in environment */
  }
}

// Tolerant parse — the DB password may contain URL-unsafe characters.
function parsePgUrl(cs) {
  const m = cs.match(/^postgres(?:ql)?:\/\/([^:]+):(.*)@([^:/]+):(\d+)\/(.+?)(\?.*)?$/);
  if (!m) throw new Error("DATABASE_URL must be postgres://user:pass@host:port/db");
  return { user: m[1], password: m[2], host: m[3], port: Number(m[4]), database: m[5] };
}

async function runFile(client, label, sql) {
  process.stdout.write(`  → ${label} ... `);
  await client.query("begin");
  try {
    await client.query(sql);
    await client.query("commit");
    console.log("ok");
  } catch (e) {
    await client.query("rollback");
    console.log("FAILED");
    throw new Error(`${label}: ${e.message}`);
  }
}

async function main() {
  loadEnvLocal();
  const cs = process.env.DATABASE_URL;
  if (!cs) {
    console.error("DATABASE_URL is not set (add it to .env.local).");
    process.exit(1);
  }
  const withSeed = !process.argv.includes("--no-seed");
  const cfg = parsePgUrl(cs);
  console.log(`Connecting to ${cfg.host}:${cfg.port}/${cfg.database} as ${cfg.user}`);

  const client = new pg.Client({ ...cfg, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    const migDir = join(ROOT, "supabase", "migrations");
    const files = readdirSync(migDir).filter((f) => f.endsWith(".sql")).sort();
    console.log(`Applying ${files.length} migration(s):`);
    for (const f of files) {
      await runFile(client, `migrations/${f}`, readFileSync(join(migDir, f), "utf8"));
    }
    if (withSeed) {
      console.log("Seeding:");
      await runFile(client, "seed.sql", readFileSync(join(ROOT, "supabase", "seed.sql"), "utf8"));
    }
    console.log("Done.");
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error("\nMigration failed:", e.message);
  process.exit(1);
});
