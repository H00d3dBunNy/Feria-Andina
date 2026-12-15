import type { NextFunction, Request, RequestHandler, Response } from "express";

export class ErrorHttp extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

/** Envuelve un controlador async para que sus errores lleguen al manejador de errores. */
export function envolver(
  controlador: (req: Request, res: Response) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    controlador(req, res).catch(next);
  };
}

export function manejarErrores(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  void _next;
  if (err instanceof ErrorHttp) {
    res.status(err.estado).json({ error: err.message });
    return;
  }
  if (typeof err === "object" && err !== null && "type" in err && err.type === "entity.parse.failed") {
    res.status(400).json({ error: "El cuerpo no es un JSON válido" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
}
