import { createAsyncThunk } from "@reduxjs/toolkit";
import type { ErrorAplicacion } from "../api/tipos";
import type { EstadoSesion } from "./sesionSlice";

/** Acciones asíncronas que usan el token de la sesión y rechazan con un ErrorAplicacion. */
export const crearAccion = createAsyncThunk.withTypes<{
  state: { sesion: EstadoSesion };
  rejectValue: ErrorAplicacion;
}>();

export function tokenDe(estado: { sesion: EstadoSesion }): string | null {
  return estado.sesion.sesion?.token ?? null;
}
