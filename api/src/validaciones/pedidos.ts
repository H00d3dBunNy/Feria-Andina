import { z } from "zod";

const entero = z.number().int().positive();

export const esquemaPedido = z
  .object({
    cooperativaId: entero,
    items: z
      .array(z.object({ productoId: entero, cantidad: entero.max(10_000) }))
      .min(1)
      .max(50),
  })
  .refine((pedido) => new Set(pedido.items.map((i) => i.productoId)).size === pedido.items.length, {
    path: ["items"],
    message: "no puede repetir productos",
  });

export type PedidoEntrada = z.infer<typeof esquemaPedido>;
