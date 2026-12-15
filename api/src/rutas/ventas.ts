import { Router } from "express";
import type { Contexto } from "../app";
import { envolver } from "../errores";
import { exigirRol } from "../middlewares/autenticacion";
import { ventasDe } from "../repositorios/ventas";
import { leer } from "../validaciones/comunes";
import { esquemaVentas } from "../validaciones/ventas";

export function rutasVentas({ pool }: Contexto): Router {
  const router = Router();

  router.get(
    "/",
    exigirRol("cooperativa"),
    envolver(async (req, res) => {
      const { agrupar } = leer(esquemaVentas, req.query);
      res.json(await ventasDe(pool, req.usuario?.cooperativaId as number, agrupar));
    }),
  );

  return router;
}
