import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoConSesion, renderConStore, simularApi } from "../pruebas/ayudas";
import { Carrito } from "./Carrito";

afterEach(() => vi.unstubAllGlobals());

const conProducto = () => ({
  ...estadoConSesion("comprador"),
  carrito: {
    cooperativaId: 1,
    vaciadoPorCambio: false,
    items: [{ productoId: 7, nombre: "Poncho", precio: 1000, stock: 3, cantidad: 2 }],
  },
});

describe("Carrito", () => {
  it("muestra el total y envía el pedido con los productos y cantidades", async () => {
    const api = simularApi({
      "POST /pedidos": { estado: 201, cuerpo: { id: 15, cooperativaId: 1, compradorId: 1, estado: "recibido", creadoEn: "2026-12-01T00:00:00Z", total: 2000, items: [] } },
    });
    const { store } = renderConStore(<Carrito />, { estado: conProducto() });

    expect(screen.getByText(/Total: .*2\.000,00/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Pedido #15 confirmado");
    expect(api.llamadas[0]?.cuerpo).toEqual({ cooperativaId: 1, items: [{ productoId: 7, cantidad: 2 }] });
    expect(store.getState().carrito.items).toEqual([]);
  });

  it("muestra el aviso de stock insuficiente y conserva el carrito", async () => {
    simularApi({ "POST /pedidos": { estado: 409, cuerpo: { error: 'Stock insuficiente de "Poncho": quedan 1' } } });
    const { store } = renderConStore(<Carrito />, { estado: conProducto() });
    await userEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Stock insuficiente");
    expect(store.getState().carrito.items).toHaveLength(1);
  });

  it("cambia cantidades y no deja pasar el stock disponible", async () => {
    renderConStore(<Carrito />, { estado: conProducto() });
    await userEvent.click(screen.getByRole("button", { name: "Agregar una unidad de Poncho" }));
    expect(screen.getByRole("button", { name: "Agregar una unidad de Poncho" })).toBeDisabled();
    expect(screen.getByText(/Total: .*3\.000,00/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Quitar" }));
    expect(screen.getByText(/Tu carrito está vacío/)).toBeInTheDocument();
  });
});
