import { Pool } from "pg";
import type { BugResult } from "./identify.ts"

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});

export async function saveBug(result: BugResult) {
    const top = result.matches[0];
    if (!result.bugFound || !top) return;

    await pool.query(
        "INSERT INTO identifications (common_name, confidence, result) VALUES ($1, $2, $3)",
        [top.commonName, top.confidence, result],
    );
}

export async function getHistory() {
    const { rows } = await pool.query(
        "SELECT id, common_name, confidence, created_at FROM identifications ORDER BY created_at DESC LIMIT 50"
    );
    return rows;
}

export async function getBug(id: number) {
  const { rows } = await pool.query(
    "SELECT result FROM identifications WHERE id = $1",
    [id],
  );
  return rows[0]?.result ?? null;
}