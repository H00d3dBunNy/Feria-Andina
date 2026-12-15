import { readFile } from "node:fs/promises";
import pg from "pg";

export type Pool = pg.Pool;

export function crearPool(urlBase: string): Pool {
  return new pg.Pool({ connectionString: urlBase });
}

export async function migrar(pool: Pool): Promise<void> {
  const sql = await readFile(new URL("./esquema.sql", import.meta.url), "utf8");
  await pool.query(sql);
}
