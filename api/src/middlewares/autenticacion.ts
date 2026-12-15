import type { RequestHandler } from "express";
import { ErrorHttp } from "../errores";
import { leerToken } from "../servicios/sesiones";
import type { Rol } from "../tipos";

export function autenticar(secreto: string): RequestHandler {
  return (req, _res, next) => {
    const encabezado = req.header("Authorization") ?? "";
    const [esquema, token] = encabezado.split(" ");
    if (esquema !== "Bearer" || !token) {
      throw new ErrorHttp(401, "Falta iniciar sesión");
    }
    req.usuario = leerToken(token, secreto);
    next();
  };
}

export function exigirRol(rol: Rol): RequestHandler {
  return (req, _res, next) => {
    if (req.usuario?.rol !== rol) {
      throw new ErrorHttp(403, "No tenés permiso para esta acción");
    }
    next();
  };
}
