import type { Estado } from "../api/tipos";

export const ESTADOS: readonly Estado[] = ["recibido", "preparado", "entregado"];

export const ETIQUETA: Record<Estado, string> = {
  recibido: "Recibido",
  preparado: "Preparado",
  entregado: "Entregado",
};

export function siguienteEstado(estado: Estado): Estado | null {
  const posicion = ESTADOS.indexOf(estado);
  return ESTADOS[posicion + 1] ?? null;
}
