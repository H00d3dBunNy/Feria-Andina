import { z } from "zod";
import { ErrorHttp } from "../errores";

z.config(z.locales.es());

/** Valida un valor y, si es inválido, lanza un 400 con el primer problema encontrado. */
export function leer<T>(esquema: z.ZodType<T>, valor: unknown): T {
  const resultado = esquema.safeParse(valor);
  if (resultado.success) {
    return resultado.data;
  }
  const problema = resultado.error.issues[0];
  const campo = problema?.path.join(".");
  throw new ErrorHttp(400, campo ? `${campo}: ${problema?.message}` : (problema?.message ?? "Datos inválidos"));
}

export const idPositivo = z.coerce.number().int().positive();

export const esquemaId = z.object({ id: idPositivo });
