import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoConSesion, renderConStore, simularApi } from "../pruebas/ayudas";
import { Productos, validarFormulario } from "./Productos";

afterEach(() => vi.unstubAllGlobals());

describe("validarFormulario", () => {
  it("acepta datos válidos y los convierte", () => {
    expect(validarFormulario({ nombre: "  Poncho ", precio: "1500,50", stock: "3" })).toEqual({
      producto: { nombre: "Poncho", precio: 1500.5, stock: 3 },
    });
  });

  it("acepta los límites: precio 0 y stock 0", () => {
    expect(validarFormulario({ nombre: "Regalo", precio: "0", stock: "0" })).toHaveProperty("producto");
  });

  it.each([
    ["nombre vacío", { nombre: "  ", precio: "1", stock: "1" }],
    ["nombre demasiado largo", { nombre: "a".repeat(121), precio: "1", stock: "1" }],
    ["precio vacío", { nombre: "A", precio: "", stock: "1" }],
    ["precio negativo", { nombre: "A", precio: "-1", stock: "1" }],
    ["precio no numérico", { nombre: "A", precio: "mucho", stock: "1" }],
    ["precio con 3 decimales", { nombre: "A", precio: "1.234", stock: "1" }],
    ["stock decimal", { nombre: "A", precio: "1", stock: "1.5" }],
    ["stock negativo", { nombre: "A", precio: "1", stock: "-1" }],
    ["stock vacío", { nombre: "A", precio: "1", stock: "" }],
  ])("rechaza %s", (_caso, datos) => {
    expect(validarFormulario(datos)).toHaveProperty("error");
  });
});

describe("Productos", () => {
  const lista = { pagina: 1, porPagina: 20, total: 1, productos: [{ id: 5, cooperativaId: 1, nombre: "Chullo", precio: 4200, stock: 6 }] };

  it("no envía el formulario si hay un dato inválido", async () => {
    const api = simularApi({ "GET /productos": { cuerpo: lista } });
    renderConStore(<Productos />, { estado: estadoConSesion("cooperativa") });
    await screen.findByRole("heading", { name: "Chullo" });

    await userEvent.type(screen.getByLabelText("Nombre"), "Bufanda");
    await userEvent.type(screen.getByLabelText("Precio (en pesos)"), "-5");
    await userEvent.type(screen.getByLabelText("Stock"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Agregar producto" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("El precio tiene que ser");
    expect(api.llamadas.some((llamada) => llamada.metodo === "POST")).toBe(false);
  });

  it("crea un producto y vuelve a cargar la lista", async () => {
    const api = simularApi({
      "GET /productos": { cuerpo: lista },
      "POST /productos": { estado: 201, cuerpo: { id: 6, cooperativaId: 1, nombre: "Bufanda", precio: 6800, stock: 2 } },
    });
    renderConStore(<Productos />, { estado: estadoConSesion("cooperativa") });
    await screen.findByRole("heading", { name: "Chullo" });

    await userEvent.type(screen.getByLabelText("Nombre"), "Bufanda");
    await userEvent.type(screen.getByLabelText("Precio (en pesos)"), "6800");
    await userEvent.type(screen.getByLabelText("Stock"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Agregar producto" }));

    await vi.waitFor(() => expect(api.llamadas.filter((llamada) => llamada.metodo === "GET").length).toBe(2));
    expect(api.llamadas.find((llamada) => llamada.metodo === "POST")?.cuerpo).toEqual({ nombre: "Bufanda", precio: 6800, stock: 2 });
  });

  it("edita un producto existente con PUT", async () => {
    const api = simularApi({
      "GET /productos": { cuerpo: lista },
      "PUT /productos/5": { cuerpo: { id: 5, cooperativaId: 1, nombre: "Chullo", precio: 4500, stock: 6 } },
    });
    renderConStore(<Productos />, { estado: estadoConSesion("cooperativa") });
    await screen.findByRole("heading", { name: "Chullo" });

    await userEvent.click(screen.getByRole("button", { name: "Editar" }));
    const precio = screen.getByLabelText("Precio (en pesos)");
    await userEvent.clear(precio);
    await userEvent.type(precio, "4500");
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await vi.waitFor(() => expect(api.llamadas.some((llamada) => llamada.metodo === "PUT")).toBe(true));
    expect(api.llamadas.find((llamada) => llamada.metodo === "PUT")?.cuerpo).toEqual({ nombre: "Chullo", precio: 4500, stock: 6 });
  });
});
