import type { Pool } from "../db/conexion";
import type { Estado, UsuarioSesion } from "../tipos";

export interface FilaPedido {
  id: number;
  cooperativaId: number;
  compradorId: number;
  estado: Estado;
  creadoEn: string;
  total: number;
  items: { productoId: number; nombre: string; cantidad: number; precioUnitario: number }[];
}

const SELECCION = `
  SELECT p.id, p.cooperativa_id AS "cooperativaId", p.comprador_id AS "compradorId",
         p.estado, p.creado_en AS "creadoEn",
         COALESCE(SUM(i.cantidad * i.precio_unitario), 0)::float8 AS total,
         COALESCE(json_agg(json_build_object(
           'productoId', i.producto_id, 'nombre', pr.nombre,
           'cantidad', i.cantidad, 'precioUnitario', i.precio_unitario::float8
         ) ORDER BY i.producto_id) FILTER (WHERE i.producto_id IS NOT NULL), '[]'::json) AS items
    FROM pedidos p
    LEFT JOIN pedido_items i ON i.pedido_id = p.id
    LEFT JOIN productos pr ON pr.id = i.producto_id`;

// Cada rol ve solo lo suyo: el comprador, sus pedidos; la cooperativa, los de su cooperativa.
const DUENO_DEL_PEDIDO = {
  comprador: "p.comprador_id = $1",
  cooperativa: "p.cooperativa_id = $1",
} as const;

function identificadorDelDueno(usuario: UsuarioSesion): number {
  return usuario.rol === "cooperativa" ? (usuario.cooperativaId as number) : usuario.id;
}

export async function listarPedidos(pool: Pool, usuario: UsuarioSesion): Promise<FilaPedido[]> {
  const { rows } = await pool.query<FilaPedido>(
    `${SELECCION} WHERE ${DUENO_DEL_PEDIDO[usuario.rol]} GROUP BY p.id ORDER BY p.id DESC`,
    [identificadorDelDueno(usuario)],
  );
  return rows;
}

export async function obtenerPedido(pool: Pool, usuario: UsuarioSesion, id: number): Promise<FilaPedido | undefined> {
  const { rows } = await pool.query<FilaPedido>(
    `${SELECCION} WHERE ${DUENO_DEL_PEDIDO[usuario.rol]} AND p.id = $2 GROUP BY p.id`,
    [identificadorDelDueno(usuario), id],
  );
  return rows[0];
}
