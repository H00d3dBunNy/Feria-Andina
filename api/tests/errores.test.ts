import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { crearApp } from "../src/app";
import { leerConfig } from "../src/config";
import type { Pool } from "../src/db/conexion";
import { firmarToken } from "../src/servicios/sesiones";
import { SECRETO } from "./ayudas";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("errores internos", () => {
  it("responde 500 sin mostrar detalles internos de la base de datos", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const poolRoto = {
      query: () => Promise.reject(new Error("password authentication failed for user feria")),
    } as unknown as Pool;
    const app = crearApp({ pool: poolRoto, config: { secretoJwt: SECRETO } });
    const token = firmarToken({ id: 1, rol: "comprador", cooperativaId: null }, SECRETO);

    const res = await request(app).get("/api/cooperativas").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Error interno del servidor" });
    expect(JSON.stringify(res.body)).not.toContain("password");
  });
});

describe("configuración", () => {
  it("exige DATABASE_URL y JWT_SECRET", () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("JWT_SECRET", "");
    expect(() => leerConfig()).toThrow("DATABASE_URL");
    vi.stubEnv("DATABASE_URL", "postgres://x");
    expect(() => leerConfig()).toThrow("JWT_SECRET");
  });

  it("lee los valores y usa el puerto 3000 por defecto", () => {
    vi.stubEnv("DATABASE_URL", "postgres://x");
    vi.stubEnv("JWT_SECRET", "s");
    vi.stubEnv("PORT", "");
    expect(leerConfig()).toEqual({ puerto: 3000, urlBase: "postgres://x", secretoJwt: "s" });
  });
});
