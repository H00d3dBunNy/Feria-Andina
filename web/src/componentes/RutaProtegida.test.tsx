import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { estadoConSesion, renderConStore } from "../pruebas/ayudas";
import { RutaProtegida } from "./RutaProtegida";

function rutas() {
  return (
    <Routes>
      <Route path="/login" element={<p>Pantalla de login</p>} />
      <Route path="/catalogo" element={<p>Pantalla del comprador</p>} />
      <Route path="/pedidos" element={<p>Pantalla de la cooperativa</p>} />
      <Route path="/productos" element={<RutaProtegida rol="cooperativa"><p>Productos privados</p></RutaProtegida>} />
    </Routes>
  );
}

describe("RutaProtegida", () => {
  it("manda al login a quien no inició sesión", () => {
    renderConStore(rutas(), { ruta: "/productos" });
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
  });

  it("manda a un comprador fuera de las pantallas de la cooperativa", () => {
    renderConStore(rutas(), { ruta: "/productos", estado: estadoConSesion("comprador") });
    expect(screen.getByText("Pantalla del comprador")).toBeInTheDocument();
    expect(screen.queryByText("Productos privados")).not.toBeInTheDocument();
  });

  it("deja pasar a la cooperativa", () => {
    renderConStore(rutas(), { ruta: "/productos", estado: estadoConSesion("cooperativa") });
    expect(screen.getByText("Productos privados")).toBeInTheDocument();
  });
});
