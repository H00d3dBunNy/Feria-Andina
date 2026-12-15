import { Router } from "express";
import type { Contexto } from "../app";
import { ErrorHttp, envolver } from "../errores";
import { exigirRol } from "../middlewares/autenticacion";
import { listarPedidos, obtenerPedido } from "../repositorios/pedidos";
import { cambiarEstado, crearPedido } from "../servicios/pedidos";
import type { UsuarioSesion } from "../tipos";
import { esquemaId, leer } from "../validaciones/comunes";
import { esquemaCambioEstado, esquemaPedido } from "../validaciones/pedidos";

export function rutasPedidos({ pool }: Contexto): Router {
  const router = Router();

  router.post(
    "/",
    exigirRol("comprador"),
    envolver(async (req, res) => {
      const entrada = leer(esquemaPedido, req.body);
      res.status(201).json(await crearPedido(pool, req.usuario as UsuarioSesion, entrada));
    }),
  );

  router.get(
    "/",
    envolver(async (req, res) => {
      res.json(await listarPedidos(pool, req.usuario as UsuarioSesion));
    }),
  );

  router.get(
    "/:id",
    envolver(async (req, res) => {
      const { id } = leer(esquemaId, req.params);
      const pedido = await obtenerPedido(pool, req.usuario as UsuarioSesion, id);
      if (!pedido) {
        throw new ErrorHttp(404, "Pedido no encontrado");
      }
      res.json(pedido);
    }),
  );

  router.patch(
    "/:id/estado",
    exigirRol("cooperativa"),
    envolver(async (req, res) => {
      const { id } = leer(esquemaId, req.params);
      const { estado } = leer(esquemaCambioEstado, req.body);
      res.json(await cambiarEstado(pool, req.usuario as UsuarioSesion, id, estado));
    }),
  );

  return router;
}
