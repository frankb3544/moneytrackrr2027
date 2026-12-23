// Creates any missing tables (db/schema.sql). Existing tables and data are left alone.
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.FLOOT_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.log("No database configured, skipping table setup.");
} else {
  const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
  try {
    const schema = await readFile("db/schema.sql", "utf8");
    await sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(7302027)`; // one build at a time
      await tx.unsafe(schema);
    });
    console.log("Database tables are ready.");
  } finally {
    await sql.end();
  }
}
