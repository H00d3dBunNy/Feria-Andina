import type { Pool } from "../db/conexion";

export interface FilaVenta {
  clave: string;
  unidades: number;
  monto: number;
}

// Los montos usan el precio guardado en cada item del pedido, no el precio actual del producto.
const POR_PRODUCTO = `
  SELECT pr.nombre AS clave,
         SUM(i.cantidad)::int AS unidades,
         SUM(i.cantidad * i.precio_unitario)::float8 AS monto
    FROM pedido_items i
    JOIN pedidos p ON p.id = i.pedido_id
    JOIN productos pr ON pr.id = i.producto_id
   WHERE p.cooperativa_id = $1
   GROUP BY pr.id, pr.nombre
   ORDER BY unidades DESC, clave`;

const POR_MES = `
  SELECT to_char(p.creado_en AT TIME ZONE 'UTC', 'YYYY-MM') AS clave,
         SUM(i.cantidad)::int AS unidades,
         SUM(i.cantidad * i.precio_unitario)::float8 AS monto
    FROM pedido_items i
    JOIN pedidos p ON p.id = i.pedido_id
   WHERE p.cooperativa_id = $1
   GROUP BY clave
   ORDER BY clave`;

export type Agrupacion = "producto" | "mes";

export async function ventasDe(pool: Pool, cooperativaId: number, agrupar: Agrupacion): Promise<FilaVenta[]> {
  const { rows } = await pool.query<FilaVenta>(agrupar === "producto" ? POR_PRODUCTO : POR_MES, [cooperativaId]);
  return rows;
}
