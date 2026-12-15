import type { Pool } from "../db/conexion";

export interface FilaCooperativa {
  id: number;
  nombre: string;
}

export async function listarCooperativas(pool: Pool): Promise<FilaCooperativa[]> {
  const { rows } = await pool.query<FilaCooperativa>("SELECT id, nombre FROM cooperativas ORDER BY nombre");
  return rows;
}
