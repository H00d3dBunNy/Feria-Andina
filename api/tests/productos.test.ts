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

beforeEach(async () => {
  await vaciarBase();
  coopA = await crearCooperativa("Manos de la Quebrada");
  coopB = await crearCooperativa("Tejedoras del Valle");
  rosa = await crearUsuario({ email: "rosa@feria.test", rol: "cooperativa", cooperativaId: coopA });
  lucia = await crearUsuario({ email: "lucia@feria.test", rol: "cooperativa", cooperativaId: coopB });
  ana = await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
});
afterAll(cerrarPool);

describe("GET /api/productos", () => {
  it("pagina de a 20, solo con productos activos de la cooperativa pedida", async () => {
    for (let i = 1; i <= 25; i++) await crearProducto(coopA, { nombre: `Producto ${i}` });
    await crearProducto(coopA, { nombre: "Dado de baja", activo: false });
    await crearProducto(coopB, { nombre: "De otra cooperativa" });

    const primera = await request(app).get(`/api/productos?cooperativaId=${coopA}`).set(conToken(ana));
    const segunda = await request(app).get(`/api/productos?cooperativaId=${coopA}&pagina=2`).set(conToken(ana));

    expect(primera.status).toBe(200);
    expect(primera.body).toMatchObject({ pagina: 1, porPagina: 20, total: 25 });
    expect(primera.body.productos).toHaveLength(20);
    expect(segunda.body.productos).toHaveLength(5);
    const nombres = [...primera.body.productos, ...segunda.body.productos].map((p: { nombre: string }) => p.nombre);
    expect(nombres).not.toContain("Dado de baja");
    expect(nombres).not.toContain("De otra cooperativa");
  });

  it("devuelve el precio como número", async () => {
    await crearProducto(coopA, { nombre: "Poncho", precio: 1234.5, stock: 3 });
    const res = await request(app).get(`/api/productos?cooperativaId=${coopA}`).set(conToken(ana));
    expect(res.body.productos[0]).toMatchObject({ nombre: "Poncho", precio: 1234.5, stock: 3, cooperativaId: coopA });
  });

  it("devuelve una lista vacía si la cooperativa no tiene productos", async () => {
    const res = await request(app).get(`/api/productos?cooperativaId=${coopB}`).set(conToken(ana));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 0, productos: [] });
  });

  it.each([
    ["sin cooperativaId", ""],
    ["con cooperativaId no numérico", "?cooperativaId=abc"],
    ["con cooperativaId cero", "?cooperativaId=0"],
    ["con una inyección SQL en cooperativaId", "?cooperativaId=1;DROP TABLE productos"],
    ["con página cero", "?cooperativaId=1&pagina=0"],
    ["con página negativa", "?cooperativaId=1&pagina=-2"],
    ["con página decimal", "?cooperativaId=1&pagina=1.5"],
  ])("devuelve 400 %s", async (_caso, consulta) => {
    const res = await request(app).get(`/api/productos${consulta}`).set(conToken(ana));
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it("exige iniciar sesión", async () => {
    const res = await request(app).get(`/api/productos?cooperativaId=${coopA}`);
    expect(res.status).toBe(401);
  });
});

describe("POST /api/productos", () => {
  it("crea el producto en la cooperativa del token, ignorando la que diga el cuerpo", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set(conToken(rosa))
      .send({ nombre: "  Poncho  ", precio: 1500, stock: 4, cooperativaId: coopB });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nombre: "Poncho", precio: 1500, stock: 4, cooperativaId: coopA });
  });

  it("guarda un nombre con comillas como texto, sin ejecutarlo (consulta parametrizada)", async () => {
    const nombre = "x'); DROP TABLE productos; --";
    const res = await request(app).post("/api/productos").set(conToken(rosa)).send({ nombre, precio: 1, stock: 1 });
    expect(res.status).toBe(201);
    expect(res.body.nombre).toBe(nombre);
    const { rows } = await obtenerPool().query("SELECT count(*)::int AS n FROM productos");
    expect(rows[0].n).toBe(1);
  });

  it("devuelve 403 si es un comprador", async () => {
    const res = await request(app).post("/api/productos").set(conToken(ana)).send({ nombre: "Poncho", precio: 1, stock: 1 });
    expect(res.status).toBe(403);
  });

  it("devuelve 401 sin sesión", async () => {
    const res = await request(app).post("/api/productos").send({ nombre: "Poncho", precio: 1, stock: 1 });
    expect(res.status).toBe(401);
  });

  it.each([
    ["nombre vacío", { nombre: "   ", precio: 1, stock: 1 }],
    ["nombre demasiado largo", { nombre: "a".repeat(121), precio: 1, stock: 1 }],
    ["precio negativo", { nombre: "A", precio: -1, stock: 1 }],
    ["precio con 3 decimales", { nombre: "A", precio: 1.234, stock: 1 }],
    ["precio como texto", { nombre: "A", precio: "10", stock: 1 }],
    ["stock negativo", { nombre: "A", precio: 1, stock: -1 }],
    ["stock decimal", { nombre: "A", precio: 1, stock: 1.5 }],
    ["falta el stock", { nombre: "A", precio: 1 }],
  ])("devuelve 400 con %s", async (_caso, cuerpo) => {
    const res = await request(app).post("/api/productos").set(conToken(rosa)).send(cuerpo);
    expect(res.status).toBe(400);
  });

  it("acepta los límites: precio 0 y stock 0", async () => {
    const res = await request(app).post("/api/productos").set(conToken(rosa)).send({ nombre: "Regalo", precio: 0, stock: 0 });
    expect(res.status).toBe(201);
  });
});

describe("PUT y DELETE /api/productos/:id", () => {
  it("modifica un producto propio", async () => {
    const id = await crearProducto(coopA, { nombre: "Viejo", precio: 10, stock: 1 });
    const res = await request(app).put(`/api/productos/${id}`).set(conToken(rosa)).send({ nombre: "Nuevo", precio: 20, stock: 5 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id, nombre: "Nuevo", precio: 20, stock: 5 });
  });

  it("devuelve 404 y no cambia nada si el producto es de otra cooperativa", async () => {
    const id = await crearProducto(coopA, { nombre: "Mío", precio: 10, stock: 1 });
    const res = await request(app).put(`/api/productos/${id}`).set(conToken(lucia)).send({ nombre: "Robado", precio: 1, stock: 99 });
    expect(res.status).toBe(404);
    const { rows } = await obtenerPool().query("SELECT nombre, stock FROM productos WHERE id = $1", [id]);
    expect(rows[0]).toEqual({ nombre: "Mío", stock: 1 });
  });

  it("devuelve 404 si no existe y 400 si el id es inválido", async () => {
    const cuerpo = { nombre: "A", precio: 1, stock: 1 };
    expect((await request(app).put("/api/productos/9999").set(conToken(rosa)).send(cuerpo)).status).toBe(404);
    expect((await request(app).put("/api/productos/abc").set(conToken(rosa)).send(cuerpo)).status).toBe(400);
  });

  it("da de baja un producto propio y deja de aparecer en el catálogo", async () => {
    const id = await crearProducto(coopA);
    const baja = await request(app).delete(`/api/productos/${id}`).set(conToken(rosa));
    expect(baja.status).toBe(204);
    const lista = await request(app).get(`/api/productos?cooperativaId=${coopA}`).set(conToken(ana));
    expect(lista.body.total).toBe(0);
    expect((await request(app).delete(`/api/productos/${id}`).set(conToken(rosa))).status).toBe(404);
  });

  it("no deja dar de baja un producto de otra cooperativa", async () => {
    const id = await crearProducto(coopA);
    const res = await request(app).delete(`/api/productos/${id}`).set(conToken(lucia));
    expect(res.status).toBe(404);
    const { rows } = await obtenerPool().query("SELECT activo FROM productos WHERE id = $1", [id]);
    expect(rows[0].activo).toBe(true);
  });

  it("devuelve 403 si un comprador intenta modificar o borrar", async () => {
    const id = await crearProducto(coopA);
    expect((await request(app).put(`/api/productos/${id}`).set(conToken(ana)).send({ nombre: "A", precio: 1, stock: 1 })).status).toBe(403);
    expect((await request(app).delete(`/api/productos/${id}`).set(conToken(ana))).status).toBe(403);
  });
});
