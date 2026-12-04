import fs from "node:fs";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query(fs.readFileSync(new URL("migrations/001-postgres.sql", import.meta.url), "utf8"));
  console.log("Postgres schema ready.");
} finally { await client.end(); }
