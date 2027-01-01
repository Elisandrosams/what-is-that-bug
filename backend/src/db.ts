import { Pool } from "pg";
import type { BugResult } from "./identify.ts"

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});

export async function saveBug(result: BugResult, filePath: string) {
    const top = result.matches[0];
    if (!result.bugFound || !top) return;

    await pool.query(
        "INSERT INTO identifications (common_name, confidence, result, photo_path) VALUES ($1, $2, $3, $4)",
        [top.commonName, top.confidence, result, filePath],
    );
}

export async function getHistory() {
    const { rows } = await pool.query(
        "SELECT id, common_name, confidence, created_at, photo_path FROM identifications ORDER BY created_at DESC LIMIT 50"
    );
    return rows;
}

export async function getBug(id: number) {
  const { rows } = await pool.query(
    "SELECT result, photo_path FROM identifications WHERE id = $1",
    [id],
  );
  return rows[0] ?? null;
}