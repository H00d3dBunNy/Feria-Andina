import { createSlice } from "@reduxjs/toolkit";
import { aErrorAplicacion, pedir } from "../api/cliente";
import type { Estado, Pedido, PedidoEntrada } from "../api/tipos";
import { crearAccion, tokenDe } from "./thunk";

export interface EstadoPedidos {
  lista: Pedido[];
  cargando: boolean;
  error: string | null;
  enviando: boolean;
  errorEnvio: string | null;
}

const inicial: EstadoPedidos = { lista: [], cargando: false, error: null, enviando: false, errorEnvio: null };

export const cargarPedidos = crearAccion("pedidos/cargar", async (_, { getState, rejectWithValue }) => {
  try {
    return await pedir<Pedido[]>("/pedidos", { token: tokenDe(getState()) });
  } catch (error) {
    return rejectWithValue(aErrorAplicacion(error));
  }
});

export const crearPedido = crearAccion("pedidos/crear", async (entrada: PedidoEntrada, { getState, rejectWithValue }) => {
  try {
    return await pedir<Pedido>("/pedidos", { metodo: "POST", cuerpo: entrada, token: tokenDe(getState()) });
  } catch (error) {
    return rejectWithValue(aErrorAplicacion(error));
  }
});

export const cambiarEstadoPedido = crearAccion(
  "pedidos/estado",
  async (datos: { id: number; estado: Estado }, { getState, rejectWithValue }) => {
    try {
      return await pedir<Pedido>(`/pedidos/${datos.id}/estado`, {
        metodo: "PATCH",
        cuerpo: { estado: datos.estado },
        token: tokenDe(getState()),
      });
    } catch (error) {
      return rejectWithValue(aErrorAplicacion(error));
    }
  },
);

const pedidosSlice = createSlice({
  name: "pedidos",
  initialState: inicial,
  reducers: {
    limpiarErrorEnvio(estado) {
      estado.errorEnvio = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarPedidos.pending, (estado) => {
        estado.cargando = true;
        estado.error = null;
      })
      .addCase(cargarPedidos.fulfilled, (estado, accion) => {
        estado.cargando = false;
        estado.lista = accion.payload;
      })
      .addCase(cargarPedidos.rejected, (estado, accion) => {
        estado.cargando = false;
        estado.error = accion.payload?.mensaje ?? "No se pudieron cargar los pedidos";
      })
      .addCase(crearPedido.pending, (estado) => {
        estado.enviando = true;
        estado.errorEnvio = null;
      })
      .addCase(crearPedido.fulfilled, (estado, accion) => {
        estado.enviando = false;
        estado.lista.unshift(accion.payload);
      })
      .addCase(crearPedido.rejected, (estado, accion) => {
        estado.enviando = false;
        estado.errorEnvio = accion.payload?.mensaje ?? "No se pudo confirmar el pedido";
      })
      .addCase(cambiarEstadoPedido.fulfilled, (estado, accion) => {
        const posicion = estado.lista.findIndex((pedido) => pedido.id === accion.payload.id);
        if (posicion >= 0) estado.lista[posicion] = accion.payload;
      })
      .addCase(cambiarEstadoPedido.rejected, (estado, accion) => {
        estado.error = accion.payload?.mensaje ?? "No se pudo cambiar el estado";
      });
  },
});

export const { limpiarErrorEnvio } = pedidosSlice.actions;
export default pedidosSlice.reducer;
