import type { Pool } from "../db/conexion";
import { ErrorHttp } from "../errores";
import { obtenerPedido, type FilaPedido } from "../repositorios/pedidos";
import { estadoPrevio } from "../dominio/estados";
import type { Estado, UsuarioSesion } from "../tipos";
import type { PedidoEntrada } from "../validaciones/pedidos";

interface ProductoBloqueado {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

/**
 * Crea el pedido y descuenta el stock en una sola transacción.
 * Los productos se bloquean (FOR UPDATE) en orden por id, así dos pedidos simultáneos
 * no pueden vender el mismo stock dos veces ni bloquearse entre sí.
 */
export async function crearPedido(pool: Pool, comprador: UsuarioSesion, entrada: PedidoEntrada): Promise<FilaPedido> {
  const cliente = await pool.connect();
  let pedidoId: number;
  try {
    await cliente.query("BEGIN");

    const ids = entrada.items.map((item) => item.productoId);
    const { rows: productos } = await cliente.query<ProductoBloqueado>(
      `SELECT id, nombre, precio::float8 AS precio, stock
         FROM productos
        WHERE id = ANY($1::int[]) AND cooperativa_id = $2 AND activo
        ORDER BY id
          FOR UPDATE`,
      [ids, entrada.cooperativaId],
    );
    if (productos.length !== ids.length) {
      throw new ErrorHttp(404, "Algún producto no existe en esa cooperativa");
    }

    const porId = new Map(productos.map((producto) => [producto.id, producto]));
    for (const item of entrada.items) {
      const producto = porId.get(item.productoId) as ProductoBloqueado;
      if (producto.stock < item.cantidad) {
        throw new ErrorHttp(409, `Stock insuficiente de "${producto.nombre}": quedan ${producto.stock}`);
      }
    }

    const { rows } = await cliente.query<{ id: number }>(
      "INSERT INTO pedidos (cooperativa_id, comprador_id) VALUES ($1, $2) RETURNING id",
      [entrada.cooperativaId, comprador.id],
    );
    pedidoId = (rows[0] as { id: number }).id;

    for (const item of entrada.items) {
      const producto = porId.get(item.productoId) as ProductoBloqueado;
      await cliente.query(
        "INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)",
        [pedidoId, item.productoId, item.cantidad, producto.precio],
      );
      await cliente.query("UPDATE productos SET stock = stock - $1 WHERE id = $2", [item.cantidad, item.productoId]);
    }

    await cliente.query("COMMIT");
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }

  return (await obtenerPedido(pool, comprador, pedidoId)) as FilaPedido;
}

/**
 * Cambia el estado de un pedido de la cooperativa. El UPDATE exige el estado previo,
 * así dos cambios simultáneos no pueden saltearse un paso.
 */
export async function cambiarEstado(
  pool: Pool,
  cooperativa: UsuarioSesion,
  id: number,
  nuevo: Estado,
): Promise<FilaPedido> {
  const previo = estadoPrevio(nuevo);
  if (previo) {
    const { rowCount } = await pool.query(
      `UPDATE pedidos SET estado = $3, actualizado_en = now()
        WHERE id = $1 AND cooperativa_id = $2 AND estado = $4`,
      [id, cooperativa.cooperativaId, nuevo, previo],
    );
    if (rowCount === 1) {
      return (await obtenerPedido(pool, cooperativa, id)) as FilaPedido;
    }
  }

  const actual = await obtenerPedido(pool, cooperativa, id);
  if (!actual) {
    throw new ErrorHttp(404, "Pedido no encontrado");
  }
  throw new ErrorHttp(409, `No se puede pasar de ${actual.estado} a ${nuevo}`);
}
