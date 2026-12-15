import { z } from "zod";

export const esquemaVentas = z.object({ agrupar: z.enum(["producto", "mes"]) });
