import { Router } from "express";
import type { Contexto } from "../app";
import { envolver } from "../errores";
import { iniciarSesion } from "../servicios/sesiones";
import { leer } from "../validaciones/comunes";
import { esquemaCredenciales } from "../validaciones/sesiones";

export function rutasSesiones({ pool, config }: Contexto): Router {
  const router = Router();

  router.post(
    "/",
    envolver(async (req, res) => {
      const credenciales = leer(esquemaCredenciales, req.body);
      res.json(await iniciarSesion(pool, config.secretoJwt, credenciales));
    }),
  );

  return router;
}
