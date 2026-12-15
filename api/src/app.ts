import express from "express";
import type { Config } from "./config";
import type { Pool } from "./db/conexion";
import { manejarErrores } from "./errores";
import { autenticar } from "./middlewares/autenticacion";
import { rutasCooperativas } from "./rutas/cooperativas";
import { rutasPedidos } from "./rutas/pedidos";
import { rutasProductos } from "./rutas/productos";
import { rutasSesiones } from "./rutas/sesiones";
import { rutasVentas } from "./rutas/ventas";

export interface Contexto {
  pool: Pool;
  config: Pick<Config, "secretoJwt">;
}

export function crearApp(contexto: Contexto) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json());

  app.get("/api/salud", (_req, res) => {
    res.json({ estado: "ok" });
  });

  app.use("/api/sesiones", rutasSesiones(contexto));
  app.use("/api/cooperativas", autenticar(contexto.config.secretoJwt), rutasCooperativas(contexto));

  app.use("/api/productos", autenticar(contexto.config.secretoJwt), rutasProductos(contexto));

  app.use("/api/pedidos", autenticar(contexto.config.secretoJwt), rutasPedidos(contexto));

  app.use("/api/ventas", autenticar(contexto.config.secretoJwt), rutasVentas(contexto));

  app.use((_req, res) => {
    res.status(404).json({ error: "Ruta no encontrada" });
  });
  app.use(manejarErrores);
  return app;
}
