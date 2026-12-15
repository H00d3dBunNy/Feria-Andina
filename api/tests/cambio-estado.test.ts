import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  cerrarPool,
  crearAppDePrueba,
  crearCooperativa,
  crearProducto,
  crearUsuario,
  obtenerPool,
  vaciarBase,
  type UsuarioDePrueba,
} from "./ayudas";

const app = crearAppDePrueba();
const conToken = (u: UsuarioDePrueba) => ({ Authorization: `Bearer ${u.token}` });

let rosa: UsuarioDePrueba;
let lucia: UsuarioDePrueba;
let ana: UsuarioDePrueba;
let pedidoId: number;

const estadoGuardado = async () =>
  (await obtenerPool().query<{ estado: string }>("SELECT estado FROM pedidos WHERE id = $1", [pedidoId])).rows[0]?.estado;
const cambiar = (usuario: UsuarioDePrueba, id: number | string, cuerpo: unknown) =>
  request(app).patch(`/api/pedidos/${id}/estado`).set(conToken(usuario)).send(cuerpo as object);

beforeEach(async () => {
  await vaciarBase();
  const coopA = await crearCooperativa("Manos de la Quebrada");
  const coopB = await crearCooperativa("Tejedoras del Valle");
  rosa = await crearUsuario({ email: "rosa@feria.test", rol: "cooperativa", cooperativaId: coopA });
  lucia = await crearUsuario({ email: "lucia@feria.test", rol: "cooperativa", cooperativaId: coopB });
  ana = await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
  const producto = await crearProducto(coopA, { stock: 10 });
  const res = await request(app)
    .post("/api/pedidos")
    .set(conToken(ana))
    .send({ cooperativaId: coopA, items: [{ productoId: producto, cantidad: 1 }] });
  pedidoId = res.body.id;
});
afterAll(cerrarPool);

describe("PATCH /api/pedidos/:id/estado", () => {
  it("recorre recibido → preparado → entregado y el comprador ve el cambio", async () => {
    const preparado = await cambiar(rosa, pedidoId, { estado: "preparado" });
    expect(preparado.status).toBe(200);
    expect(preparado.body.estado).toBe("preparado");

    const entregado = await cambiar(rosa, pedidoId, { estado: "entregado" });
    expect(entregado.status).toBe(200);

    const vistoPorAna = await request(app).get(`/api/pedidos/${pedidoId}`).set(conToken(ana));
    expect(vistoPorAna.body.estado).toBe("entregado");
  });

  it.each([
    ["saltar de recibido a entregado", "recibido", "entregado"],
    ["repetir el estado actual", "recibido", "recibido"],
  ])("devuelve 409 al %s y no cambia nada", async (_caso, _desde, hasta) => {
    const res = await cambiar(rosa, pedidoId, { estado: hasta });
    expect(res.status).toBe(409);
    expect(await estadoGuardado()).toBe("recibido");
  });

  it("devuelve 409 al retroceder o al cambiar un pedido ya entregado", async () => {
    await cambiar(rosa, pedidoId, { estado: "preparado" });
    expect((await cambiar(rosa, pedidoId, { estado: "recibido" })).status).toBe(409);
    await cambiar(rosa, pedidoId, { estado: "entregado" });
    expect((await cambiar(rosa, pedidoId, { estado: "preparado" })).status).toBe(409);
    expect((await cambiar(rosa, pedidoId, { estado: "entregado" })).status).toBe(409);
    expect(await estadoGuardado()).toBe("entregado");
  });

  it("no se saltea un paso aunque lleguen dos cambios a la vez", async () => {
    const respuestas = await Promise.all([
      cambiar(rosa, pedidoId, { estado: "entregado" }),
      cambiar(rosa, pedidoId, { estado: "entregado" }),
    ]);
    expect(respuestas.map((r) => r.status)).toEqual([409, 409]);
    expect(await estadoGuardado()).toBe("recibido");
  });

  it("devuelve 404 y no cambia nada si el pedido es de otra cooperativa", async () => {
    const res = await cambiar(lucia, pedidoId, { estado: "preparado" });
    expect(res.status).toBe(404);
    expect(await estadoGuardado()).toBe("recibido");
  });

  it("devuelve 404 si el pedido no existe", async () => {
    expect((await cambiar(rosa, 99999, { estado: "preparado" })).status).toBe(404);
  });

  it.each([
    ["un estado inventado", { estado: "cancelado" }],
    ["sin estado", {}],
    ["un estado que no es texto", { estado: 3 }],
  ])("devuelve 400 con %s", async (_caso, cuerpo) => {
    expect((await cambiar(rosa, pedidoId, cuerpo)).status).toBe(400);
  });

  it("devuelve 400 con un id inválido", async () => {
    expect((await cambiar(rosa, "abc", { estado: "preparado" })).status).toBe(400);
  });

  it("devuelve 403 si lo intenta un comprador y 401 sin sesión", async () => {
    expect((await cambiar(ana, pedidoId, { estado: "preparado" })).status).toBe(403);
    const sinSesion = await request(app).patch(`/api/pedidos/${pedidoId}/estado`).send({ estado: "preparado" });
    expect(sinSesion.status).toBe(401);
    expect(await estadoGuardado()).toBe("recibido");
  });
});
