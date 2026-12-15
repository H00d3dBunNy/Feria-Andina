import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoConSesion, renderConStore, simularApi } from "../pruebas/ayudas";
import { Catalogo } from "./Catalogo";

afterEach(() => vi.unstubAllGlobals());

const productos = [
  { id: 1, cooperativaId: 1, nombre: "Poncho de llama", precio: 18500, stock: 2 },
  { id: 2, cooperativaId: 1, nombre: "Mate de calabaza", precio: 2500, stock: 0 },
];

function montar() {
  const api = simularApi({
    "GET /cooperativas": { cuerpo: [{ id: 1, nombre: "Manos de la Quebrada" }, { id: 2, nombre: "Tejedoras del Valle" }] },
    "GET /productos": { cuerpo: { pagina: 1, porPagina: 20, total: 2, productos } },
  });
  const pantalla = renderConStore(<Catalogo />, { estado: estadoConSesion("comprador") });
  return { api, ...pantalla };
}

describe("Catalogo", () => {
  it("carga los productos de la primera cooperativa con el token de la sesión", async () => {
    const { api } = montar();
    expect(await screen.findByRole("heading", { name: "Poncho de llama" })).toBeInTheDocument();
    const consulta = api.llamadas.find((llamada) => llamada.ruta.startsWith("/productos"));
    expect(consulta?.ruta).toBe("/productos?cooperativaId=1&pagina=1");
    expect(consulta?.autorizacion).toBe("Bearer token-prueba");
  });

  it("marca «Sin stock» el producto agotado y no deja agregarlo", async () => {
    montar();
    const mate = (await screen.findByRole("heading", { name: "Mate de calabaza" })).closest("article") as HTMLElement;
    expect(within(mate).getByText("Sin stock")).toBeInTheDocument();
    expect(within(mate).getByRole("button")).toBeDisabled();
  });

  it("agrega al carrito, muestra el resumen y respeta el stock", async () => {
    const { store } = montar();
    const poncho = (await screen.findByRole("heading", { name: "Poncho de llama" })).closest("article") as HTMLElement;
    const agregar = within(poncho).getByRole("button", { name: "Agregar al carrito" });

    await userEvent.click(agregar);
    expect(await screen.findByText(/1 producto · /)).toBeInTheDocument();
    await userEvent.click(agregar);
    expect(await screen.findByText(/2 productos · /)).toBeInTheDocument();
    expect(within(poncho).getByRole("button", { name: "Máximo en el carrito" })).toBeDisabled();
    expect(store.getState().carrito.items[0]?.cantidad).toBe(2);
  });

  it("muestra el error si falla la carga", async () => {
    simularApi({
      "GET /cooperativas": { cuerpo: [{ id: 1, nombre: "Manos de la Quebrada" }] },
      "GET /productos": { estado: 500, cuerpo: { error: "Error interno del servidor" } },
    });
    renderConStore(<Catalogo />, { estado: estadoConSesion("comprador") });
    expect(await screen.findByRole("alert")).toHaveTextContent("Error interno del servidor");
  });
});
