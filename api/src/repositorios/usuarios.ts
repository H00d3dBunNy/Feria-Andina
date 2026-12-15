import type { Pool } from "../db/conexion";
import type { Rol } from "../tipos";

export interface FilaUsuario {
  id: number;
  email: string;
  passwordHash: string;
  rol: Rol;
  cooperativaId: number | null;
}

export async function buscarUsuarioPorEmail(pool: Pool, email: string): Promise<FilaUsuario | undefined> {
  const { rows } = await pool.query<FilaUsuario>(
    `SELECT id, email, password_hash AS "passwordHash", rol, cooperativa_id AS "cooperativaId"
       FROM usuarios WHERE email = $1`,
    [email],
  );
  return rows[0];
}
