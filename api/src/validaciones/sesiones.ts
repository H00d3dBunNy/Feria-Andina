import { z } from "zod";

export const esquemaCredenciales = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

export type Credenciales = z.infer<typeof esquemaCredenciales>;
