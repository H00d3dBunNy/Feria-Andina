import express from "express";
import type { Config } from "./config";
import type { Pool } from "./db/conexion";
import { manejarErrores } from "./errores";

export interface Contexto {
  pool: Pool;
  config: Pick<Config, "secretoJwt">;
}

export function crearApp(contexto: Contexto) {
  void contexto;
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json());

  app.get("/api/salud", (_req, res) => {
    res.json({ estado: "ok" });
  });

  app.use((_req, res) => {
    res.status(404).json({ error: "Ruta no encontrada" });
  });
  app.use(manejarErrores);
  return app;
}
