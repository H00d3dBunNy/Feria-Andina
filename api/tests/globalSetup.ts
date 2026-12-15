import { crearPool, migrar } from "../src/db/conexion";

export default async function setup() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Definí DATABASE_URL apuntando a una base de PRUEBA (se vacía en cada test).");
  }
  const pool = crearPool(url);
  await migrar(pool);
  await pool.end();
}
