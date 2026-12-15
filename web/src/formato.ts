const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const fecha = new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short", year: "numeric" });

export function formatearPesos(monto: number): string {
  return pesos.format(monto);
}

export function formatearFecha(iso: string): string {
  return fecha.format(new Date(iso));
}

export function formatearMes(clave: string): string {
  const coincidencia = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(clave);
  if (!coincidencia) return clave;
  const nombre = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(Number(coincidencia[1]), Number(coincidencia[2]) - 1, 1)),
  );
  return `${nombre} ${coincidencia[1]}`;
}
