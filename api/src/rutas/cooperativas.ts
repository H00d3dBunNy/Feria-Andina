import { Router } from "express";
import type { Contexto } from "../app";
import { envolver } from "../errores";
import { listarCooperativas } from "../repositorios/cooperativas";

export function rutasCooperativas({ pool }: Contexto): Router {
  const router = Router();

  router.get(
    "/",
    envolver(async (_req, res) => {
      res.json(await listarCooperativas(pool));
    }),
  );

  return router;
}
