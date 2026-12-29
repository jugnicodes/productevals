import "server-only";
import path from "node:path";
import fs from "node:fs";
import { SCHEMA_SQL } from "./schema";
import { seed } from "./seed";

/**
 * Database access.
 *
 * Local first: with no DATABASE_URL the app runs an embedded Postgres (PGlite)
 * that persists to ./.data/pg, so there is nothing to install.
 * Server later: set DATABASE_URL to a hosted Postgres (Neon, Supabase, RDS) and
 * `npm i pg`; the same SQL runs unchanged.
 */

type Row = Record<string, any>;
export interface Db {
  query<T extends Row = Row>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
  exec(text: string): Promise<unknown>;
}

const g = globalThis as unknown as { __evalsDb?: Promise<Db> };

async function open(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const pg: any = await import("pg");
    // One connection per server instance: tx() sends begin/commit as separate queries,
    // so they must land on the same connection.
    const pool = new (pg.default ?? pg).Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
    const db: Db = {
      query: (t, p) => pool.query(t, p as any[]),
      exec: (t) => pool.query(t),
    };
    await migrate(db);
    return db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  // Vercel functions can only write to /tmp; there the embedded database is temporary demo data
  const dir = process.env.VERCEL ? path.join("/tmp", "evals-pg") : path.join(process.cwd(), ".data", "pg");
  fs.mkdirSync(dir, { recursive: true });
  const pgl = new PGlite(dir);
  await pgl.waitReady;
  const db: Db = {
    query: (t, p) => pgl.query(t, p as any[]) as any,
    exec: (t) => pgl.exec(t),
  };
  await migrate(db);
  return db;
}

async function migrate(db: Db) {
  await db.exec(SCHEMA_SQL);
  const { rows } = await db.query("select count(*)::int as n from users");
  if (rows[0].n === 0) await seed(db);
}

export function getDb(): Promise<Db> {
  if (!g.__evalsDb) {
    g.__evalsDb = open().catch((e) => {
      g.__evalsDb = undefined;
      throw e;
    });
  }
  return g.__evalsDb;
}

/** Serialize writes: PGlite is single-connection, and this keeps multi-statement work atomic. */
let chain: Promise<unknown> = Promise.resolve();
export async function tx<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  const db = await getDb();
  const run = chain.then(async () => {
    await db.exec("begin");
    try {
      const out = await fn(db);
      await db.exec("commit");
      return out;
    } catch (e) {
      await db.exec("rollback");
      throw e;
    }
  });
  chain = run.catch(() => undefined);
  return run;
}

export async function q<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  await chain; // don't interleave with an open transaction
  const r = await db.query<T>(text, params);
  return r.rows;
}

export async function one<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

export function id(prefix = ""): string {
  const b = crypto.getRandomValues(new Uint8Array(12));
  return prefix + Array.from(b, (x) => x.toString(36).padStart(2, "0")).join("").slice(0, 18);
}
