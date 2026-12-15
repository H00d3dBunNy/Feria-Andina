import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { SECRETO, cerrarPool, crearAppDePrueba, crearCooperativa, crearUsuario, vaciarBase } from "./ayudas";

const app = crearAppDePrueba();

beforeEach(vaciarBase);
afterAll(cerrarPool);

describe("POST /api/sesiones", () => {
  it("devuelve token, rol y cooperativa con credenciales válidas", async () => {
    const cooperativaId = await crearCooperativa("Manos de la Quebrada");
    await crearUsuario({ email: "rosa@feria.test", rol: "cooperativa", cooperativaId });

    const res = await request(app).post("/api/sesiones").send({ email: "rosa@feria.test", password: "clave1234" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ rol: "cooperativa", cooperativaId, email: "rosa@feria.test" });
    const payload = jwt.verify(res.body.token, SECRETO) as jwt.JwtPayload;
    expect(payload.rol).toBe("cooperativa");
  });

  it("ignora mayúsculas y espacios en el email", async () => {
    await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
    const res = await request(app).post("/api/sesiones").send({ email: "  ANA@feria.test ", password: "clave1234" });
    expect(res.status).toBe(200);
    expect(res.body.cooperativaId).toBeNull();
  });

  it("devuelve 401 con una contraseña incorrecta", async () => {
    await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
    const res = await request(app).post("/api/sesiones").send({ email: "ana@feria.test", password: "otra" });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Email o contraseña incorrectos" });
  });

  it("devuelve el mismo 401 si el email no existe", async () => {
    const res = await request(app).post("/api/sesiones").send({ email: "nadie@feria.test", password: "clave1234" });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Email o contraseña incorrectos" });
  });

  it.each([
    ["sin cuerpo", undefined],
    ["sin contraseña", { email: "ana@feria.test" }],
    ["con email inválido", { email: "no-es-un-email", password: "x" }],
    ["con tipos incorrectos", { email: 5, password: {} }],
  ])("devuelve 400 %s", async (_caso, cuerpo) => {
    const res = await request(app).post("/api/sesiones").send(cuerpo);
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });
});

describe("autenticación con token", () => {
  it("rechaza pedidos sin token", async () => {
    const res = await request(app).get("/api/cooperativas");
    expect(res.status).toBe(401);
  });

  it("rechaza un token firmado con otro secreto", async () => {
    const falso = jwt.sign({ rol: "cooperativa", cooperativaId: 1 }, "otro-secreto", { subject: "1" });
    const res = await request(app).get("/api/cooperativas").set("Authorization", `Bearer ${falso}`);
    expect(res.status).toBe(401);
  });

  it("rechaza un token sin firma (alg none)", async () => {
    const codificar = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
    const sinFirma = `${codificar({ alg: "none", typ: "JWT" })}.${codificar({ sub: "1", rol: "cooperativa", cooperativaId: 1 })}.`;
    const res = await request(app).get("/api/cooperativas").set("Authorization", `Bearer ${sinFirma}`);
    expect(res.status).toBe(401);
  });

  it("rechaza un token vencido", async () => {
    const vencido = jwt.sign({ rol: "comprador", cooperativaId: null }, SECRETO, { subject: "1", expiresIn: -10 });
    const res = await request(app).get("/api/cooperativas").set("Authorization", `Bearer ${vencido}`);
    expect(res.status).toBe(401);
  });

  it("lista las cooperativas con un token válido", async () => {
    await crearCooperativa("Tejedoras del Valle");
    await crearCooperativa("Manos de la Quebrada");
    const comprador = await crearUsuario({ email: "ana@feria.test", rol: "comprador" });
    const res = await request(app).get("/api/cooperativas").set("Authorization", `Bearer ${comprador.token}`);
    expect(res.status).toBe(200);
    expect(res.body.map((c: { nombre: string }) => c.nombre)).toEqual(["Manos de la Quebrada", "Tejedoras del Valle"]);
  });
});
