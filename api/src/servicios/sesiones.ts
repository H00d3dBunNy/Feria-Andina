import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { Pool } from "../db/conexion";
import { ErrorHttp } from "../errores";
import { buscarUsuarioPorEmail } from "../repositorios/usuarios";
import type { UsuarioSesion } from "../tipos";
import type { Credenciales } from "../validaciones/sesiones";

const COSTO_BCRYPT = 10;
const DURACION_TOKEN = "8h";

// Se compara contra un hash falso cuando el email no existe, para que la respuesta
// tarde lo mismo y no revele qué cuentas están registradas.
const HASH_FALSO = bcrypt.hashSync("clave-que-no-existe", COSTO_BCRYPT);

const esquemaToken = z.object({
  sub: z.coerce.number().int().positive(),
  rol: z.enum(["cooperativa", "comprador"]),
  cooperativaId: z.number().int().positive().nullable(),
});

export function hashearPassword(password: string, costo = COSTO_BCRYPT): string {
  return bcrypt.hashSync(password, costo);
}

export function firmarToken(usuario: UsuarioSesion, secreto: string): string {
  return jwt.sign({ rol: usuario.rol, cooperativaId: usuario.cooperativaId }, secreto, {
    algorithm: "HS256",
    subject: String(usuario.id),
    expiresIn: DURACION_TOKEN,
  });
}

export function leerToken(token: string, secreto: string): UsuarioSesion {
  try {
    const payload = jwt.verify(token, secreto, { algorithms: ["HS256"] });
    const datos = esquemaToken.parse(payload);
    return { id: datos.sub, rol: datos.rol, cooperativaId: datos.cooperativaId };
  } catch {
    throw new ErrorHttp(401, "Sesión inválida o vencida");
  }
}

export async function iniciarSesion(pool: Pool, secreto: string, credenciales: Credenciales) {
  const usuario = await buscarUsuarioPorEmail(pool, credenciales.email);
  const coincide = await bcrypt.compare(credenciales.password, usuario?.passwordHash ?? HASH_FALSO);
  if (!usuario || !coincide) {
    throw new ErrorHttp(401, "Email o contraseña incorrectos");
  }
  const sesion: UsuarioSesion = { id: usuario.id, rol: usuario.rol, cooperativaId: usuario.cooperativaId };
  return {
    token: firmarToken(sesion, secreto),
    rol: usuario.rol,
    cooperativaId: usuario.cooperativaId,
    email: usuario.email,
  };
}
