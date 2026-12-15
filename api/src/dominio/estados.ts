import type { Estado } from "../tipos";

export const ESTADOS = ["recibido", "preparado", "entregado"] as const satisfies readonly Estado[];

const SIGUIENTE: Record<Estado, Estado | null> = {
  recibido: "preparado",
  preparado: "entregado",
  entregado: null,
};

export function siguienteEstado(estado: Estado): Estado | null {
  return SIGUIENTE[estado];
}

/** Estado desde el que se puede llegar a `estado`; `null` si es el inicial. */
export function estadoPrevio(estado: Estado): Estado | null {
  return ESTADOS.find((candidato) => SIGUIENTE[candidato] === estado) ?? null;
}

/** Solo se avanza de a un paso: recibido → preparado → entregado. */
export function puedeCambiar(desde: Estado, hasta: Estado): boolean {
  return SIGUIENTE[desde] === hasta;
}
