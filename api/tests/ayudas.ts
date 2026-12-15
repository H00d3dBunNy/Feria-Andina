import { crearApp } from "../src/app";
import { firmarToken, hashearPassword } from "../src/servicios/sesiones";
import type { Rol, UsuarioSesion } from "../src/tipos";
import { crearPool, type Pool } from "../src/db/conexion";

export const SECRETO = "secreto-solo-para-tests";

let pool: Pool | undefined;

export function obtenerPool(): Pool {
  pool ??= crearPool(process.env.DATABASE_URL as string);
  return pool;
}

export function crearAppDePrueba() {
  return crearApp({ pool: obtenerPool(), config: { secretoJwt: SECRETO } });
}

export async function vaciarBase(): Promise<void> {
  await obtenerPool().query(
    "TRUNCATE pedido_items, pedidos, productos, usuarios, cooperativas RESTART IDENTITY CASCADE",
  );
}

export async function cerrarPool(): Promise<void> {
  await pool?.end();
  pool = undefined;
}

export async function crearCooperativa(nombre: string): Promise<number> {
  const { rows } = await obtenerPool().query<{ id: number }>(
    "INSERT INTO cooperativas (nombre) VALUES ($1) RETURNING id",
    [nombre],
  );
  return rows[0]?.id as number;
}

export interface UsuarioDePrueba extends UsuarioSesion {
  email: string;
  token: string;
}

export async function crearUsuario(datos: {
  email: string;
  rol: Rol;
  cooperativaId?: number;
  password?: string;
}): Promise<UsuarioDePrueba> {
  const { rows } = await obtenerPool().query<{ id: number }>(
    "INSERT INTO usuarios (email, password_hash, rol, cooperativa_id) VALUES ($1, $2, $3, $4) RETURNING id",
    [datos.email, hashearPassword(datos.password ?? "clave1234", 4), datos.rol, datos.cooperativaId ?? null],
  );
  const sesion: UsuarioSesion = { id: rows[0]?.id as number, rol: datos.rol, cooperativaId: datos.cooperativaId ?? null };
  return { ...sesion, email: datos.email, token: firmarToken(sesion, SECRETO) };
}
