import { describe, expect, it } from "vitest";
import type { Producto } from "../api/tipos";
import { crearStore } from "./index";
import { agregar, cambiarCantidad, quitar, seleccionarCantidadTotal, seleccionarTotal, vaciar } from "./carritoSlice";
import { crearPedido } from "./pedidosSlice";

const poncho: Producto = { id: 1, cooperativaId: 1, nombre: "Poncho", precio: 1500.5, stock: 3 };
const chullo: Producto = { id: 2, cooperativaId: 1, nombre: "Chullo", precio: 300, stock: 10 };
const aguayo: Producto = { id: 3, cooperativaId: 2, nombre: "Aguayo", precio: 9800, stock: 5 };

describe("carrito", () => {
  it("suma cantidades y calcula el total con calcularTotal", () => {
    const store = crearStore();
    store.dispatch(agregar(poncho));
    store.dispatch(agregar(poncho));
    store.dispatch(agregar(chullo));
    expect(seleccionarCantidadTotal(store.getState())).toBe(3);
    expect(seleccionarTotal(store.getState())).toBe(3301);
  });

  it("no deja superar el stock al agregar ni al cambiar la cantidad", () => {
    const store = crearStore();
    for (let i = 0; i < 5; i++) store.dispatch(agregar(poncho));
    expect(store.getState().carrito.items[0]?.cantidad).toBe(3);
    store.dispatch(cambiarCantidad({ productoId: 1, cantidad: 99 }));
    expect(store.getState().carrito.items[0]?.cantidad).toBe(3);
  });

  it("no agrega un producto sin stock", () => {
    const store = crearStore();
    store.dispatch(agregar({ ...poncho, stock: 0 }));
    expect(store.getState().carrito.items).toEqual([]);
  });

  it("quita el producto al bajar la cantidad a cero y libera la cooperativa", () => {
    const store = crearStore();
    store.dispatch(agregar(poncho));
    store.dispatch(cambiarCantidad({ productoId: 1, cantidad: 0 }));
    expect(store.getState().carrito).toMatchObject({ items: [], cooperativaId: null });
  });

  it("ignora cantidades decimales y productos que no están en el carrito", () => {
    const store = crearStore();
    store.dispatch(agregar(chullo));
    store.dispatch(cambiarCantidad({ productoId: 2, cantidad: 2.9 }));
    store.dispatch(cambiarCantidad({ productoId: 99, cantidad: 4 }));
    expect(store.getState().carrito.items).toHaveLength(1);
    expect(store.getState().carrito.items[0]?.cantidad).toBe(2);
  });

  it("se vacía y avisa si se agrega un producto de otra cooperativa", () => {
    const store = crearStore();
    store.dispatch(agregar(poncho));
    store.dispatch(agregar(aguayo));
    const { carrito } = store.getState();
    expect(carrito.items.map((i) => i.productoId)).toEqual([3]);
    expect(carrito.cooperativaId).toBe(2);
    expect(carrito.vaciadoPorCambio).toBe(true);
  });

  it("quitar y vaciar dejan el carrito en blanco", () => {
    const store = crearStore();
    store.dispatch(agregar(poncho));
    store.dispatch(agregar(chullo));
    store.dispatch(quitar(1));
    expect(store.getState().carrito.items).toHaveLength(1);
    store.dispatch(vaciar());
    expect(store.getState().carrito.items).toEqual([]);
  });

  it("se vacía cuando el pedido se confirma", () => {
    const store = crearStore();
    store.dispatch(agregar(poncho));
    store.dispatch({ type: crearPedido.fulfilled.type, payload: { id: 1 } });
    expect(store.getState().carrito.items).toEqual([]);
  });
});
