import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { Pool, types, type PoolClient } from "pg";
import { db as sqlite } from "./db-sqlite";
export { newId } from "./db-sqlite";

// All stored integers are JS-safe timestamps, scores or counts.
types.setTypeParser(20, Number);
types.setTypeParser(1700, Number);

type Value = string | number | null;
type Row = Record<string, string | number | boolean | null>;
type Connection = { query: (sql: string, values?: Value[]) => Promise<{ rows: Row[]; rowCount: number | null }> };
const transactionContext = new AsyncLocalStorage<Connection | "sqlite">();
let pool: Pool | undefined;

function postgres(): Pool {
  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
  return pool;
}

/** Our SQL uses ? binds for local SQLite; translate only this bounded subset. */
export function postgresSql(sql: string): string {
  let index = 0;
  const ignore = /^\s*INSERT OR IGNORE\b/i.test(sql);
  const converted = sql.replace(/INSERT OR IGNORE/i, "INSERT")
    .replace(/'(?:''|[^'])*'|\?/g, (match) => match === "?" ? `$${++index}` : match);
  return ignore ? `${converted.trim().replace(/;$/, "")} ON CONFLICT DO NOTHING` : converted;
}

async function query(sql: string, values: Value[]) {
  if (process.env.DATABASE_URL) {
    if (!/^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL)) throw new Error("Invalid DATABASE_URL");
    const context = transactionContext.getStore();
    const connection = context && context !== "sqlite" ? context : postgres();
    return connection.query(postgresSql(sql), values);
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is required on Vercel; ephemeral storage is disabled");
  if (!transactionContext.getStore()) await localTransaction;
  const statement = sqlite().prepare(sql);
  if (/^\s*(SELECT|WITH|PRAGMA)\b/i.test(sql)) {
    const rows = statement.all(...values) as Row[];
    return { rows, rowCount: rows.length };
  }
  const result = statement.run(...values);
  return { rows: [] as Row[], rowCount: Number(result.changes) };
}

const database = {
  prepare(sql: string) {
    return {
      async get(...values: Value[]): Promise<Row | undefined> { return (await query(sql, values)).rows[0]; },
      async all(...values: Value[]): Promise<Row[]> { return (await query(sql, values)).rows; },
      async run(...values: Value[]): Promise<{ changes: number }> { return { changes: (await query(sql, values)).rowCount ?? 0 }; },
    };
  },
  async transaction<T>(work: () => Promise<T>): Promise<T> {
    if (transactionContext.getStore()) return work();
    if (!process.env.DATABASE_URL) {
      if (process.env.VERCEL) throw new Error("DATABASE_URL is required on Vercel");
      // Serialize async local transactions as SQLite shares one connection.
      const previous = localTransaction;
      let release!: () => void;
      localTransaction = new Promise<void>((resolve) => { release = resolve; });
      await previous;
      try {
        sqlite().exec("BEGIN IMMEDIATE");
        try {
          const result = await transactionContext.run("sqlite", work);
          sqlite().exec("COMMIT");
          return result;
        } catch (error) {
          sqlite().exec("ROLLBACK");
          throw error;
        }
      } finally { release(); }
    }
    const client: PoolClient = await postgres().connect();
    try {
      await client.query("BEGIN");
      const result = await transactionContext.run(client, work);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
  },
  async lockRun(id: string) {
    if (process.env.DATABASE_URL) await query("SELECT id FROM runs WHERE id = ? FOR UPDATE", [id]);
  },
  async close() {
    if (pool) { await pool.end(); pool = undefined; }
    else if (!process.env.DATABASE_URL) sqlite().close();
  },
};
let localTransaction = Promise.resolve();
export function db() { return database; }
