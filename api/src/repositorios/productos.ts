import type { Pool } from "../db/conexion";
import type { ProductoEntrada } from "../validaciones/productos";

export const PRODUCTOS_POR_PAGINA = 20;

export interface FilaProducto {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

const COLUMNAS = `id, cooperativa_id AS "cooperativaId", nombre, precio::float8 AS precio, stock`;

export async function listarProductos(pool: Pool, cooperativaId: number, pagina: number) {
  const { rows } = await pool.query<FilaProducto>(
    `SELECT ${COLUMNAS} FROM productos
      WHERE cooperativa_id = $1 AND activo
      ORDER BY id LIMIT $2 OFFSET $3`,
    [cooperativaId, PRODUCTOS_POR_PAGINA, (pagina - 1) * PRODUCTOS_POR_PAGINA],
  );
  const conteo = await pool.query<{ total: number }>(
    "SELECT count(*)::int AS total FROM productos WHERE cooperativa_id = $1 AND activo",
    [cooperativaId],
  );
  return { productos: rows, total: conteo.rows[0]?.total ?? 0 };
}

export async function crearProducto(pool: Pool, cooperativaId: number, datos: ProductoEntrada) {
  const { rows } = await pool.query<FilaProducto>(
    `INSERT INTO productos (cooperativa_id, nombre, precio, stock) VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNAS}`,
    [cooperativaId, datos.nombre, datos.precio, datos.stock],
  );
  return rows[0] as FilaProducto;
}

export async function actualizarProducto(pool: Pool, cooperativaId: number, id: number, datos: ProductoEntrada) {
  const { rows } = await pool.query<FilaProducto>(
    `UPDATE productos SET nombre = $3, precio = $4, stock = $5
      WHERE id = $1 AND cooperativa_id = $2 AND activo
     RETURNING ${COLUMNAS}`,
    [id, cooperativaId, datos.nombre, datos.precio, datos.stock],
  );
  return rows[0];
}

export async function darDeBajaProducto(pool: Pool, cooperativaId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    "UPDATE productos SET activo = FALSE WHERE id = $1 AND cooperativa_id = $2 AND activo",
    [id, cooperativaId],
  );
  return rowCount === 1;
}
