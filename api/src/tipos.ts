export type Rol = "cooperativa" | "comprador";

export interface UsuarioSesion {
  id: number;
  rol: Rol;
  /** Solo las cuentas con rol cooperativa pertenecen a una cooperativa. */
  cooperativaId: number | null;
}

declare module "express-serve-static-core" {
  interface Request {
    usuario?: UsuarioSesion;
  }
}

export type Estado = "recibido" | "preparado" | "entregado";
