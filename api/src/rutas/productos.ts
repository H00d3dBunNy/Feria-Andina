import { Router } from "express";
import type { Contexto } from "../app";
import { ErrorHttp, envolver } from "../errores";
import { exigirRol } from "../middlewares/autenticacion";
import {
  PRODUCTOS_POR_PAGINA,
  actualizarProducto,
  crearProducto,
  darDeBajaProducto,
  listarProductos,
} from "../repositorios/productos";
import { esquemaId, leer } from "../validaciones/comunes";
import { esquemaListadoProductos, esquemaProducto } from "../validaciones/productos";

export function rutasProductos({ pool }: Contexto): Router {
  const router = Router();
  const soloCooperativa = exigirRol("cooperativa");

  router.get(
    "/",
    envolver(async (req, res) => {
      const { cooperativaId, pagina } = leer(esquemaListadoProductos, req.query);
      const { productos, total } = await listarProductos(pool, cooperativaId, pagina);
      res.json({ pagina, porPagina: PRODUCTOS_POR_PAGINA, total, productos });
    }),
  );

  router.post(
    "/",
    soloCooperativa,
    envolver(async (req, res) => {
      const datos = leer(esquemaProducto, req.body);
      // La cooperativa sale siempre del token: nunca se confía en lo que diga el cuerpo.
      const producto = await crearProducto(pool, req.usuario?.cooperativaId as number, datos);
      res.status(201).json(producto);
    }),
  );

  router.put(
    "/:id",
    soloCooperativa,
    envolver(async (req, res) => {
      const { id } = leer(esquemaId, req.params);
      const datos = leer(esquemaProducto, req.body);
      const producto = await actualizarProducto(pool, req.usuario?.cooperativaId as number, id, datos);
      if (!producto) {
        throw new ErrorHttp(404, "Producto no encontrado");
      }
      res.json(producto);
    }),
  );

  router.delete(
    "/:id",
    soloCooperativa,
    envolver(async (req, res) => {
      const { id } = leer(esquemaId, req.params);
      if (!(await darDeBajaProducto(pool, req.usuario?.cooperativaId as number, id))) {
        throw new ErrorHttp(404, "Producto no encontrado");
      }
      res.status(204).end();
    }),
  );

  return router;
}
