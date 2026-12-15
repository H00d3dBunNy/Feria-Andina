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

let coopA: number;
let coopB: number;
let rosa: UsuarioDePrueba;
let lucia: UsuarioDePrueba;
let ana: UsuarioDePrueba;
let poncho: number;
let gorro: number;

async function pedir(cooperativaId: number, items: { productoId: number; cantidad: number }[], fecha?: string) {
  const res = await request(app).post("/api/pedidos").set(conToken(ana)).send({ cooperativaId, items });
  if (fecha) {
    await obtenerPool().query("UPDATE pedidos SET creado_en = $2 WHERE id = $1", [res.body.id, fecha]);
  }
}

beforeEach(async () => {
  await vaciarBase();
  coopA = await crearCooperativa("Manos de la Quebrada");
  coopB = await crearCooperativa("Tejedoras del Valle");
  rosa = await crearUsuario({ email: "rosa@feria.test", rol: "cooperativa", cooperativaId: coopA });
  lucia = await crearUsuario({ email: "lucia@feria.test", rol: "cooperativa", cooperativaId: coopB });
  ana = await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
  poncho = await crearProducto(coopA, { nombre: "Poncho", precio: 1500, stock: 50 });
  gorro = await crearProducto(coopA, { nombre: "Gorro", precio: 300, stock: 50 });
});
afterAll(cerrarPool);

const ventas = (usuario: UsuarioDePrueba, agrupar?: string) =>
  request(app).get("/api/ventas").query(agrupar ? { agrupar } : {}).set(conToken(usuario));

describe("GET /api/ventas", () => {
  beforeEach(async () => {
    await pedir(coopA, [{ productoId: poncho, cantidad: 2 }, { productoId: gorro, cantidad: 5 }], "2026-10-15T12:00:00Z");
    await pedir(coopA, [{ productoId: gorro, cantidad: 1 }], "2026-11-03T12:00:00Z");
    await pedir(coopA, [{ productoId: poncho, cantidad: 1 }], "2026-11-20T12:00:00Z");
  });

  it("suma unidades y monto por producto, de mayor a menor venta", async () => {
    const res = await ventas(rosa, "producto");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { clave: "Gorro", unidades: 6, monto: 1800 },
      { clave: "Poncho", unidades: 3, monto: 4500 },
    ]);
  });

  it("suma unidades y monto por mes, en orden cronológico", async () => {
    const res = await ventas(rosa, "mes");
    expect(res.body).toEqual([
      { clave: "2026-10", unidades: 7, monto: 4500 },
      { clave: "2026-11", unidades: 2, monto: 1800 },
    ]);
  });

  it("usa el precio del momento de la venta, no el precio actual", async () => {
    await obtenerPool().query("UPDATE productos SET precio = 1 WHERE id = $1", [poncho]);
    const res = await ventas(rosa, "producto");
    expect(res.body.find((v: { clave: string }) => v.clave === "Poncho").monto).toBe(4500);
  });

  it("cada cooperativa ve solo sus ventas", async () => {
    expect((await ventas(lucia, "producto")).body).toEqual([]);
    expect((await ventas(lucia, "mes")).body).toEqual([]);
  });

  it.each([[undefined], ["semana"], [""]])("devuelve 400 con agrupar = %s", async (agrupar) => {
    expect((await ventas(rosa, agrupar)).status).toBe(400);
  });

  it("devuelve 403 a un comprador y 401 sin sesión", async () => {
    expect((await ventas(ana, "mes")).status).toBe(403);
    expect((await request(app).get("/api/ventas?agrupar=mes")).status).toBe(401);
  });
});
