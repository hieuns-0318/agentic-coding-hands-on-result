/**
 * Vitest global setup — load .env.local into process.env so integration tests
 * (which talk to the real Supabase project) can read DATABASE_URL /
 * SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_* . Harmless for unit tests.
 */
import { readFileSync } from "node:fs";
import "@testing-library/jest-dom";

try {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch {
  /* .env.local optional — integration suites skip when vars are absent */
}
