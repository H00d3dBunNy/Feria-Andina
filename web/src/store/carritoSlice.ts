import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Producto } from "../api/tipos";
import { calcularTotal } from "../carrito/calcularTotal";
import { crearPedido } from "./pedidosSlice";

export interface ItemCarrito {
  productoId: number;
  nombre: string;
  precio: number;
  stock: number;
  cantidad: number;
}

export interface EstadoCarrito {
  cooperativaId: number | null;
  items: ItemCarrito[];
  /** Avisa que el carrito se vació al cambiar de cooperativa. */
  vaciadoPorCambio: boolean;
}

const inicial: EstadoCarrito = { cooperativaId: null, items: [], vaciadoPorCambio: false };

const carritoSlice = createSlice({
  name: "carrito",
  initialState: inicial,
  reducers: {
    agregar(estado, accion: PayloadAction<Producto>) {
      const producto = accion.payload;
      estado.vaciadoPorCambio = false;
      // Cada pedido es de una sola cooperativa.
      if (estado.cooperativaId !== producto.cooperativaId) {
        estado.vaciadoPorCambio = estado.items.length > 0;
        estado.items = [];
        estado.cooperativaId = producto.cooperativaId;
      }
      const existente = estado.items.find((item) => item.productoId === producto.id);
      if (existente) {
        existente.stock = producto.stock;
        existente.cantidad = Math.min(existente.cantidad + 1, producto.stock);
      } else if (producto.stock > 0) {
        estado.items.push({
          productoId: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          stock: producto.stock,
          cantidad: 1,
        });
      }
    },
    cambiarCantidad(estado, accion: PayloadAction<{ productoId: number; cantidad: number }>) {
      const item = estado.items.find((candidato) => candidato.productoId === accion.payload.productoId);
      if (!item) return;
      const cantidad = Math.trunc(accion.payload.cantidad);
      if (cantidad < 1) {
        estado.items = estado.items.filter((candidato) => candidato !== item);
      } else {
        item.cantidad = Math.min(cantidad, item.stock);
      }
      if (estado.items.length === 0) estado.cooperativaId = null;
    },
    quitar(estado, accion: PayloadAction<number>) {
      estado.items = estado.items.filter((item) => item.productoId !== accion.payload);
      if (estado.items.length === 0) estado.cooperativaId = null;
    },
    vaciar() {
      return inicial;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(crearPedido.fulfilled, () => inicial);
  },
});

export const { agregar, cambiarCantidad, quitar, vaciar } = carritoSlice.actions;
export default carritoSlice.reducer;

export const seleccionarTotal = createSelector(
  (estado: { carrito: EstadoCarrito }) => estado.carrito.items,
  (items) => calcularTotal(items),
);

export const seleccionarCantidadTotal = createSelector(
  (estado: { carrito: EstadoCarrito }) => estado.carrito.items,
  (items) => items.reduce((suma, item) => suma + item.cantidad, 0),
);
