import { createSlice } from "@reduxjs/toolkit";
import { aErrorAplicacion, pedir } from "../api/cliente";
import type { Agrupacion, Venta } from "../api/tipos";
import { crearAccion, tokenDe } from "./thunk";

export interface EstadoVentas {
  agrupacion: Agrupacion;
  filas: Venta[];
  cargando: boolean;
  error: string | null;
}

export const cargarVentas = crearAccion("ventas/cargar", async (agrupar: Agrupacion, { getState, rejectWithValue }) => {
  try {
    const filas = await pedir<Venta[]>(`/ventas?agrupar=${agrupar}`, { token: tokenDe(getState()) });
    return { agrupar, filas };
  } catch (error) {
    return rejectWithValue(aErrorAplicacion(error));
  }
});

const inicial: EstadoVentas = { agrupacion: "producto", filas: [], cargando: false, error: null };

const ventasSlice = createSlice({
  name: "ventas",
  initialState: inicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarVentas.pending, (estado) => {
        estado.cargando = true;
        estado.error = null;
      })
      .addCase(cargarVentas.fulfilled, (estado, accion) => {
        estado.cargando = false;
        estado.agrupacion = accion.payload.agrupar;
        estado.filas = accion.payload.filas;
      })
      .addCase(cargarVentas.rejected, (estado, accion) => {
        estado.cargando = false;
        estado.error = accion.payload?.mensaje ?? "No se pudieron cargar las ventas";
      });
  },
});

export default ventasSlice.reducer;
