import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { Rol } from "../api/tipos";
import { useAppSelector } from "../store/hooks";

export function inicioDe(rol: Rol): string {
  return rol === "comprador" ? "/catalogo" : "/pedidos";
}

export function RutaProtegida({ rol, children }: { rol?: Rol; children: ReactNode }) {
  const sesion = useAppSelector((estado) => estado.sesion.sesion);

  if (!sesion) return <Navigate to="/login" replace />;
  if (rol && sesion.rol !== rol) return <Navigate to={inicioDe(sesion.rol)} replace />;
  return children;
}
