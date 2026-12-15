import type { Pool } from "./conexion";
import { crearPedido } from "../servicios/pedidos";
import { hashearPassword } from "../servicios/sesiones";
import type { Estado, UsuarioSesion } from "../tipos";

/** Contraseña de las cuentas de demostración. Solo para desarrollo y demos. */
export const PASSWORD_DEMO = "demo1234";

async function insertar<T>(pool: Pool, sql: string, valores: unknown[]): Promise<T> {
  const { rows } = await pool.query(sql, valores);
  return rows[0] as T;
}

/** Carga una cooperativa con productos, dos compradores y pedidos en cada estado y en varios meses. */
export async function cargarDatosDePrueba(pool: Pool): Promise<void> {
  const hash = hashearPassword(PASSWORD_DEMO);

  const quebrada = (await insertar<{ id: number }>(pool, "INSERT INTO cooperativas (nombre) VALUES ($1) RETURNING id", ["Manos de la Quebrada"])).id;
  const valle = (await insertar<{ id: number }>(pool, "INSERT INTO cooperativas (nombre) VALUES ($1) RETURNING id", ["Tejedoras del Valle"])).id;

  const usuario = async (email: string, rol: "cooperativa" | "comprador", cooperativaId: number | null) =>
    (await insertar<{ id: number }>(
      pool,
      "INSERT INTO usuarios (email, password_hash, rol, cooperativa_id) VALUES ($1, $2, $3, $4) RETURNING id",
      [email, hash, rol, cooperativaId],
    )).id;
  await usuario("rosa@feria.test", "cooperativa", quebrada);
  await usuario("lucia@feria.test", "cooperativa", valle);
  const ana = await usuario("ana@feria.test", "comprador", null);
  const beto = await usuario("beto@feria.test", "comprador", null);

  const producto = async (cooperativaId: number, nombre: string, precio: number, stock: number) =>
    (await insertar<{ id: number }>(
      pool,
      "INSERT INTO productos (cooperativa_id, nombre, precio, stock) VALUES ($1, $2, $3, $4) RETURNING id",
      [cooperativaId, nombre, precio, stock],
    )).id;
  const poncho = await producto(quebrada, "Poncho de lana de llama", 18500, 30);
  const chullo = await producto(quebrada, "Chullo andino", 4200, 60);
  const bufanda = await producto(quebrada, "Bufanda de alpaca", 6800, 40);
  const guantes = await producto(quebrada, "Guantes tejidos", 3900, 50);
  const manta = await producto(quebrada, "Manta de alpaca", 32000, 3);
  await producto(quebrada, "Mate de calabaza", 2500, 0);
  const aguayo = await producto(valle, "Aguayo multicolor", 9800, 25);
  const mantel = await producto(valle, "Mantel tejido", 12500, 15);
  await producto(valle, "Bolso de telar", 7600, 20);

  const pedidos: { comprador: number; cooperativaId: number; items: [number, number][]; estado: Estado; fecha: string }[] = [
    { comprador: ana, cooperativaId: quebrada, items: [[poncho, 2], [chullo, 4]], estado: "entregado", fecha: "2026-09-12T15:00:00Z" },
    { comprador: beto, cooperativaId: quebrada, items: [[bufanda, 5], [guantes, 5]], estado: "entregado", fecha: "2026-09-27T15:00:00Z" },
    { comprador: ana, cooperativaId: quebrada, items: [[poncho, 3]], estado: "entregado", fecha: "2026-10-08T15:00:00Z" },
    { comprador: beto, cooperativaId: quebrada, items: [[chullo, 10], [bufanda, 2]], estado: "entregado", fecha: "2026-10-21T15:00:00Z" },
    { comprador: ana, cooperativaId: quebrada, items: [[manta, 1], [guantes, 2]], estado: "entregado", fecha: "2026-11-05T15:00:00Z" },
    { comprador: beto, cooperativaId: quebrada, items: [[poncho, 1], [chullo, 3]], estado: "preparado", fecha: "2026-12-01T15:00:00Z" },
    { comprador: ana, cooperativaId: quebrada, items: [[bufanda, 4]], estado: "recibido", fecha: "2026-12-03T15:00:00Z" },
    { comprador: ana, cooperativaId: valle, items: [[aguayo, 3], [mantel, 2]], estado: "entregado", fecha: "2026-11-14T15:00:00Z" },
    { comprador: beto, cooperativaId: valle, items: [[aguayo, 1]], estado: "recibido", fecha: "2026-12-02T15:00:00Z" },
  ];

  for (const datos of pedidos) {
    const sesion: UsuarioSesion = { id: datos.comprador, rol: "comprador", cooperativaId: null };
    const pedido = await crearPedido(pool, sesion, {
      cooperativaId: datos.cooperativaId,
      items: datos.items.map(([productoId, cantidad]) => ({ productoId, cantidad })),
    });
    await pool.query("UPDATE pedidos SET estado = $2, creado_en = $3, actualizado_en = $3 WHERE id = $1", [
      pedido.id,
      datos.estado,
      datos.fecha,
    ]);
  }
}
