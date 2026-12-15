import { z } from "zod";
import { idPositivo } from "./comunes";

const tieneDosDecimalesComoMucho = (valor: number) => Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-6;

export const esquemaProducto = z.object({
  nombre: z.string().trim().min(1).max(120),
  precio: z.number().min(0).max(99_999_999.99).refine(tieneDosDecimalesComoMucho, "como máximo 2 decimales"),
  stock: z.number().int().min(0).max(1_000_000),
});

export const esquemaListadoProductos = z.object({
  cooperativaId: idPositivo,
  pagina: idPositivo.max(1_000_000).default(1),
});

export type ProductoEntrada = z.infer<typeof esquemaProducto>;
