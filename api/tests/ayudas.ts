import { crearApp } from "../src/app";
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
