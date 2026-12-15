import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoConSesion, renderConStore, simularApi } from "../pruebas/ayudas";
import { Ventas } from "./Ventas";

afterEach(() => vi.unstubAllGlobals());

describe("Ventas", () => {
  it("muestra las ventas por producto y cambia a por mes", async () => {
    const api = simularApi({
      "GET /ventas": () => ({
        cuerpo: [{ clave: "2026-11", unidades: 3, monto: 4500 }],
      }),
    });
    renderConStore(<Ventas />, { estado: estadoConSesion("cooperativa") });

    expect(await screen.findByRole("cell", { name: "2026-11" })).toBeInTheDocument();
    expect(screen.getByText(/Total: 3 unidades/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Por mes" }));
    await vi.waitFor(() => expect(api.llamadas.map((l) => l.ruta)).toContain("/ventas?agrupar=mes"));
  });

  it("muestra el mes con nombre en español", async () => {
    simularApi({ "GET /ventas": { cuerpo: [{ clave: "2026-11", unidades: 2, monto: 1800 }] } });
    renderConStore(<Ventas />, { estado: estadoConSesion("cooperativa") });
    await userEvent.click(await screen.findByRole("button", { name: "Por mes" }));
    expect(await screen.findByRole("cell", { name: /noviembre 2026/i })).toBeInTheDocument();
  });

  it("avisa cuando todavía no hay ventas", async () => {
    simularApi({ "GET /ventas": { cuerpo: [] } });
    renderConStore(<Ventas />, { estado: estadoConSesion("cooperativa") });
    expect(await screen.findByText("Todavía no hay ventas.")).toBeInTheDocument();
  });
});
