import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { cerrarPool, crearAppDePrueba } from "./ayudas";

describe("GET /api/salud", () => {
  afterAll(cerrarPool);

  it("responde ok", async () => {
    const res = await request(crearAppDePrueba()).get("/api/salud");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ estado: "ok" });
  });

  it("devuelve 404 con formato { error } en rutas inexistentes", async () => {
    const res = await request(crearAppDePrueba()).get("/api/nada");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Ruta no encontrada" });
  });

  it("devuelve 400 con un JSON inválido", async () => {
    const res = await request(crearAppDePrueba())
      .post("/api/sesiones")
      .set("Content-Type", "application/json")
      .send("{no es json");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "El cuerpo no es un JSON válido" });
  });
});
