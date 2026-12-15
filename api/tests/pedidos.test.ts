import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  cerrarPool,
  crearAppDePrueba,
  crearCooperativa,
  crearProducto,
  crearUsuario,
  obtenerPool,
  stockDe,
  vaciarBase,
  type UsuarioDePrueba,
} from "./ayudas";

const app = crearAppDePrueba();
const conToken = (u: UsuarioDePrueba) => ({ Authorization: `Bearer ${u.token}` });
const contarPedidos = async () =>
  (await obtenerPool().query<{ n: number }>("SELECT count(*)::int AS n FROM pedidos")).rows[0]?.n;

let coopA: number;
let coopB: number;
let rosa: UsuarioDePrueba;
let lucia: UsuarioDePrueba;
let ana: UsuarioDePrueba;
let beto: UsuarioDePrueba;
let poncho: number;
let gorro: number;

beforeEach(async () => {
  await vaciarBase();
  coopA = await crearCooperativa("Manos de la Quebrada");
  coopB = await crearCooperativa("Tejedoras del Valle");
  rosa = await crearUsuario({ email: "rosa@feria.test", rol: "cooperativa", cooperativaId: coopA });
  lucia = await crearUsuario({ email: "lucia@feria.test", rol: "cooperativa", cooperativaId: coopB });
  ana = await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
  beto = await crearUsuario({ email: "beto@feria.test", rol: "comprador" });
  poncho = await crearProducto(coopA, { nombre: "Poncho", precio: 1500.5, stock: 5 });
  gorro = await crearProducto(coopA, { nombre: "Gorro", precio: 300, stock: 2 });
});
afterAll(cerrarPool);

const pedir = (usuario: UsuarioDePrueba, cuerpo: unknown) =>
  request(app).post("/api/pedidos").set(conToken(usuario)).send(cuerpo as object);

describe("POST /api/pedidos", () => {
  it("crea el pedido, calcula el total y descuenta el stock", async () => {
    const res = await pedir(ana, {
      cooperativaId: coopA,
      items: [
        { productoId: poncho, cantidad: 2 },
        { productoId: gorro, cantidad: 1 },
      ],
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ cooperativaId: coopA, compradorId: ana.id, estado: "recibido", total: 3301 });
    expect(res.body.items).toEqual([
      { productoId: poncho, nombre: "Poncho", cantidad: 2, precioUnitario: 1500.5 },
      { productoId: gorro, nombre: "Gorro", cantidad: 1, precioUnitario: 300 },
    ]);
    expect(await stockDe(poncho)).toBe(3);
    expect(await stockDe(gorro)).toBe(1);
  });

  it("guarda el precio del momento: un cambio posterior no altera el pedido", async () => {
    const res = await pedir(ana, { cooperativaId: coopA, items: [{ productoId: gorro, cantidad: 1 }] });
    await obtenerPool().query("UPDATE productos SET precio = 999 WHERE id = $1", [gorro]);
    const consulta = await request(app).get(`/api/pedidos/${res.body.id}`).set(conToken(ana));
    expect(consulta.body.total).toBe(300);
  });

  it("permite pedir exactamente todo el stock (límite) y deja el stock en cero", async () => {
    const res = await pedir(ana, { cooperativaId: coopA, items: [{ productoId: gorro, cantidad: 2 }] });
    expect(res.status).toBe(201);
    expect(await stockDe(gorro)).toBe(0);
  });

  it("devuelve 409 si se pide una unidad más que el stock, sin crear el pedido ni tocar el stock", async () => {
    const res = await pedir(ana, { cooperativaId: coopA, items: [{ productoId: gorro, cantidad: 3 }] });
    expect(res.status).toBe(409);
    expect(res.body.error).toContain("Gorro");
    expect(await stockDe(gorro)).toBe(2);
    expect(await contarPedidos()).toBe(0);
  });

  it("revierte todo si un solo item no tiene stock", async () => {
    const res = await pedir(ana, {
      cooperativaId: coopA,
      items: [
        { productoId: poncho, cantidad: 1 },
        { productoId: gorro, cantidad: 9 },
      ],
    });
    expect(res.status).toBe(409);
    expect(await stockDe(poncho)).toBe(5);
    expect(await contarPedidos()).toBe(0);
  });

  it("no vende dos veces el mismo stock cuando llegan pedidos simultáneos", async () => {
    const intento = () => pedir(ana, { cooperativaId: coopA, items: [{ productoId: poncho, cantidad: 3 }] });
    const respuestas = await Promise.all([intento(), intento(), intento()]);
    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    expect(await stockDe(poncho)).toBe(2);
  });

  it("espera a que se libere la fila bloqueada antes de decidir si hay stock", async () => {
    const otraSesion = await obtenerPool().connect();
    try {
      await otraSesion.query("BEGIN");
      await otraSesion.query("SELECT 1 FROM productos WHERE id = $1 FOR UPDATE", [gorro]);

      let terminado = false;
      const pendiente = pedir(ana, { cooperativaId: coopA, items: [{ productoId: gorro, cantidad: 2 }] }).then((r) => {
        terminado = true;
        return r;
      });
      await new Promise((resolver) => setTimeout(resolver, 300));
      expect(terminado).toBe(false);

      await otraSesion.query("UPDATE productos SET stock = 0 WHERE id = $1", [gorro]);
      await otraSesion.query("COMMIT");

      const res = await pendiente;
      expect(res.status).toBe(409);
      expect(await contarPedidos()).toBe(0);
    } finally {
      otraSesion.release();
    }
  });

  it.each([
    ["sin items", { cooperativaId: 1, items: [] }],
    ["sin cooperativaId", { items: [{ productoId: 1, cantidad: 1 }] }],
    ["items que no es una lista", { cooperativaId: 1, items: "poncho" }],
    ["cantidad cero", { cooperativaId: 1, items: [{ productoId: 1, cantidad: 0 }] }],
    ["cantidad negativa", { cooperativaId: 1, items: [{ productoId: 1, cantidad: -3 }] }],
    ["cantidad decimal", { cooperativaId: 1, items: [{ productoId: 1, cantidad: 1.5 }] }],
    ["cantidad como texto", { cooperativaId: 1, items: [{ productoId: 1, cantidad: "2" }] }],
    ["productos repetidos", { cooperativaId: 1, items: [{ productoId: 1, cantidad: 1 }, { productoId: 1, cantidad: 1 }] }],
    ["más de 50 items", { cooperativaId: 1, items: Array.from({ length: 51 }, (_, i) => ({ productoId: i + 1, cantidad: 1 })) }],
  ])("devuelve 400 con %s", async (_caso, cuerpo) => {
    const res = await pedir(ana, cuerpo);
    expect(res.status).toBe(400);
    expect(await contarPedidos()).toBe(0);
  });

  it("devuelve 404 si un producto es de otra cooperativa, no existe o está dado de baja", async () => {
    const ajeno = await crearProducto(coopB, { stock: 5 });
    const baja = await crearProducto(coopA, { stock: 5, activo: false });
    for (const productoId of [ajeno, baja, 99999]) {
      const res = await pedir(ana, { cooperativaId: coopA, items: [{ productoId, cantidad: 1 }] });
      expect(res.status).toBe(404);
    }
    expect(await stockDe(ajeno)).toBe(5);
  });

  it("devuelve 403 si lo intenta una cooperativa y 401 sin sesión", async () => {
    const cuerpo = { cooperativaId: coopA, items: [{ productoId: poncho, cantidad: 1 }] };
    expect((await pedir(rosa, cuerpo)).status).toBe(403);
    expect((await request(app).post("/api/pedidos").send(cuerpo)).status).toBe(401);
    expect(await stockDe(poncho)).toBe(5);
  });
});

describe("GET /api/pedidos", () => {
  it("cada rol ve solo lo suyo", async () => {
    const deAna = await pedir(ana, { cooperativaId: coopA, items: [{ productoId: poncho, cantidad: 1 }] });
    const otroProducto = await crearProducto(coopB, { stock: 3 });
    await pedir(beto, { cooperativaId: coopB, items: [{ productoId: otroProducto, cantidad: 1 }] });

    const deAnaLista = await request(app).get("/api/pedidos").set(conToken(ana));
    const deRosaLista = await request(app).get("/api/pedidos").set(conToken(rosa));
    const deLuciaLista = await request(app).get("/api/pedidos").set(conToken(lucia));

    expect(deAnaLista.body.map((p: { id: number }) => p.id)).toEqual([deAna.body.id]);
    expect(deRosaLista.body.map((p: { id: number }) => p.id)).toEqual([deAna.body.id]);
    expect(deLuciaLista.body).toHaveLength(1);
    expect(deLuciaLista.body[0].compradorId).toBe(beto.id);
  });

  it("devuelve 404 al consultar el pedido de otro comprador o de otra cooperativa", async () => {
    const pedido = await pedir(ana, { cooperativaId: coopA, items: [{ productoId: poncho, cantidad: 1 }] });
    const ruta = `/api/pedidos/${pedido.body.id}`;
    expect((await request(app).get(ruta).set(conToken(ana))).status).toBe(200);
    expect((await request(app).get(ruta).set(conToken(rosa))).status).toBe(200);
    expect((await request(app).get(ruta).set(conToken(beto))).status).toBe(404);
    expect((await request(app).get(ruta).set(conToken(lucia))).status).toBe(404);
    expect((await request(app).get("/api/pedidos/abc").set(conToken(ana))).status).toBe(400);
  });
});
