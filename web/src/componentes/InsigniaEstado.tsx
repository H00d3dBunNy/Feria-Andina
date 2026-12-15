import type { CSSProperties } from "react";
import type { Estado } from "../api/tipos";
import { ETIQUETA } from "../pedidos/estados";

const COLORES: Record<Estado, { fondo: string; texto: string }> = {
  recibido: { fondo: "#fff1d6", texto: "#7a4b00" },
  preparado: { fondo: "#dce9f7", texto: "#16406b" },
  entregado: { fondo: "#e3f1ea", texto: "#1f5a41" },
};

export function InsigniaEstado({ estado }: { estado: Estado }) {
  const estilo: CSSProperties = {
    background: COLORES[estado].fondo,
    color: COLORES[estado].texto,
    padding: "0.15rem 0.6rem",
    borderRadius: "999px",
    fontSize: "0.8rem",
    fontWeight: 700,
  };
  return <span style={estilo}>{ETIQUETA[estado]}</span>;
}
