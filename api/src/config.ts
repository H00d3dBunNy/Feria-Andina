function requerida(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre}`);
  }
  return valor;
}

export function leerConfig() {
  return {
    puerto: Number(process.env.PORT ?? 3000),
    urlBase: requerida("DATABASE_URL"),
    secretoJwt: requerida("JWT_SECRET"),
  };
}

export type Config = ReturnType<typeof leerConfig>;
