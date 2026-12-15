import type { ErrorAplicacion } from "./tipos";

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

interface Opciones {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  cuerpo?: unknown;
  token?: string | null;
}

export async function pedir<T>(ruta: string, { metodo = "GET", cuerpo, token }: Opciones = {}): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: {
        ...(cuerpo !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, "No se pudo conectar con el servidor. Revisá tu conexión.");
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }
  const datos: unknown = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const mensaje =
      typeof datos === "object" && datos !== null && "error" in datos && typeof datos.error === "string"
        ? datos.error
        : "Ocurrió un error inesperado";
    throw new ErrorApi(respuesta.status, mensaje);
  }
  return datos as T;
}

export function aErrorAplicacion(error: unknown): ErrorAplicacion {
  if (error instanceof ErrorApi) {
    return { mensaje: error.message, estado: error.estado };
  }
  return { mensaje: "Ocurrió un error inesperado", estado: 0 };
}
