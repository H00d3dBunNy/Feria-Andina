import { createSlice } from "@reduxjs/toolkit";
import { aErrorAplicacion, pedir } from "../api/cliente";
import type { Cooperativa, PaginaProductos, Producto, ProductoEntrada } from "../api/tipos";
import { crearAccion, tokenDe } from "./thunk";

export interface EstadoCatalogo {
  cooperativas: Cooperativa[];
  productos: Producto[];
  pagina: number;
  porPagina: number;
  total: number;
  cargando: boolean;
  error: string | null;
}

const inicial: EstadoCatalogo = {
  cooperativas: [],
  productos: [],
  pagina: 1,
  porPagina: 20,
  total: 0,
  cargando: false,
  error: null,
};

export const cargarCooperativas = crearAccion("catalogo/cooperativas", async (_, { getState, rejectWithValue }) => {
  try {
    return await pedir<Cooperativa[]>("/cooperativas", { token: tokenDe(getState()) });
  } catch (error) {
    return rejectWithValue(aErrorAplicacion(error));
  }
});

export const cargarProductos = crearAccion(
  "catalogo/productos",
  async (consulta: { cooperativaId: number; pagina: number }, { getState, rejectWithValue }) => {
    try {
      return await pedir<PaginaProductos>(
        `/productos?cooperativaId=${consulta.cooperativaId}&pagina=${consulta.pagina}`,
        { token: tokenDe(getState()) },
      );
    } catch (error) {
      return rejectWithValue(aErrorAplicacion(error));
    }
  },
);

export const guardarProducto = crearAccion(
  "catalogo/guardar",
  async (datos: { id?: number; producto: ProductoEntrada }, { getState, rejectWithValue }) => {
    try {
      const token = tokenDe(getState());
      return datos.id
        ? await pedir<Producto>(`/productos/${datos.id}`, { metodo: "PUT", cuerpo: datos.producto, token })
        : await pedir<Producto>("/productos", { metodo: "POST", cuerpo: datos.producto, token });
    } catch (error) {
      return rejectWithValue(aErrorAplicacion(error));
    }
  },
);

export const darDeBajaProducto = crearAccion("catalogo/baja", async (id: number, { getState, rejectWithValue }) => {
  try {
    await pedir<void>(`/productos/${id}`, { metodo: "DELETE", token: tokenDe(getState()) });
    return id;
  } catch (error) {
    return rejectWithValue(aErrorAplicacion(error));
  }
});

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: inicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCooperativas.fulfilled, (estado, accion) => {
        estado.cooperativas = accion.payload;
      })
      .addCase(cargarProductos.pending, (estado) => {
        estado.cargando = true;
        estado.error = null;
      })
      .addCase(cargarProductos.fulfilled, (estado, accion) => {
        estado.cargando = false;
        estado.productos = accion.payload.productos;
        estado.pagina = accion.payload.pagina;
        estado.porPagina = accion.payload.porPagina;
        estado.total = accion.payload.total;
      })
      .addCase(cargarProductos.rejected, (estado, accion) => {
        estado.cargando = false;
        estado.error = accion.payload?.mensaje ?? "No se pudo cargar el catálogo";
      })
      .addCase(cargarCooperativas.rejected, (estado, accion) => {
        estado.error = accion.payload?.mensaje ?? "No se pudieron cargar las cooperativas";
      });
  },
});

export default catalogoSlice.reducer;
