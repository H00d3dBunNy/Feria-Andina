import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Pedido } from "../api/tipos";
import { estadoConSesion, renderConStore, simularApi } from "../pruebas/ayudas";
import { Pedidos } from "./Pedidos";

afterEach(() => vi.unstubAllGlobals());

const pedido = (id: number, estado: Pedido["estado"]): Pedido => ({
  id,
  cooperativaId: 1,
  compradorId: 9,
  estado,
  creadoEn: "2026-12-01T15:00:00Z",
  total: 4200,
  items: [{ productoId: 1, nombre: "Chullo andino", cantidad: 1, precioUnitario: 4200 }],
});

describe("Pedidos de la cooperativa", () => {
  it("avanza el estado de un pedido y lo refleja en pantalla", async () => {
    const api = simularApi({
      "GET /pedidos": { cuerpo: [pedido(2, "recibido"), pedido(1, "entregado")] },
      "PATCH /pedidos/2/estado": (cuerpo) => ({ cuerpo: { ...pedido(2, "recibido"), estado: (cuerpo as { estado: string }).estado } }),
    });
    renderConStore(<Pedidos />, { estado: estadoConSesion("cooperativa") });

    const tarjeta = (await screen.findByRole("heading", { name: "Pedido #2" })).closest("article") as HTMLElement;
    await userEvent.click(within(tarjeta).getByRole("button", { name: "Marcar como preparado" }));

    expect(await within(tarjeta).findByRole("button", { name: "Marcar como entregado" })).toBeInTheDocument();
    const cambio = api.llamadas.find((llamada) => llamada.metodo === "PATCH");
    expect(cambio?.cuerpo).toEqual({ estado: "preparado" });
  });

  it("no ofrece avanzar un pedido ya entregado", async () => {
    simularApi({ "GET /pedidos": { cuerpo: [pedido(1, "entregado")] } });
    renderConStore(<Pedidos />, { estado: estadoConSesion("cooperativa") });
    const tarjeta = (await screen.findByRole("heading", { name: "Pedido #1" })).closest("article") as HTMLElement;
    expect(within(tarjeta).queryByRole("button")).not.toBeInTheDocument();
  });

  it("filtra por estado", async () => {
    simularApi({ "GET /pedidos": { cuerpo: [pedido(2, "recibido"), pedido(1, "entregado")] } });
    renderConStore(<Pedidos />, { estado: estadoConSesion("cooperativa") });
    await screen.findByRole("heading", { name: "Pedido #2" });
    await userEvent.click(screen.getByRole("button", { name: "Entregado" }));
    expect(screen.queryByRole("heading", { name: "Pedido #2" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pedido #1" })).toBeInTheDocument();
  });

  it("el comprador ve sus pedidos sin botones para cambiar el estado", async () => {
    simularApi({ "GET /pedidos": { cuerpo: [pedido(2, "recibido")] } });
    renderConStore(<Pedidos />, { estado: estadoConSesion("comprador") });
    expect(await screen.findByRole("heading", { name: "Mis pedidos" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Marcar como/ })).not.toBeInTheDocument();
  });
});
