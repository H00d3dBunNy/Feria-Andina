import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderConStore, simularApi } from "../pruebas/ayudas";
import { Login } from "./Login";

afterEach(() => vi.unstubAllGlobals());

function pantalla() {
  return renderConStore(
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/catalogo" element={<p>Pantalla del catálogo</p>} />
      <Route path="/pedidos" element={<p>Pantalla de pedidos</p>} />
    </Routes>,
    { ruta: "/login" },
  );
}

describe("Login", () => {
  it("deshabilita el botón hasta completar los dos campos", async () => {
    pantalla();
    const boton = screen.getByRole("button", { name: "Entrar" });
    expect(boton).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Email"), "ana@feria.test");
    expect(boton).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Contraseña"), "demo1234");
    expect(boton).toBeEnabled();
  });

  it("lleva al comprador al catálogo después de iniciar sesión", async () => {
    simularApi({ "POST /sesiones": { cuerpo: { token: "t", rol: "comprador", cooperativaId: null, email: "ana@feria.test" } } });
    pantalla();
    await userEvent.type(screen.getByLabelText("Email"), "ana@feria.test");
    await userEvent.type(screen.getByLabelText("Contraseña"), "demo1234");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Pantalla del catálogo")).toBeInTheDocument();
  });

  it("lleva a la cooperativa a sus pedidos", async () => {
    simularApi({ "POST /sesiones": { cuerpo: { token: "t", rol: "cooperativa", cooperativaId: 1, email: "rosa@feria.test" } } });
    pantalla();
    await userEvent.type(screen.getByLabelText("Email"), "rosa@feria.test");
    await userEvent.type(screen.getByLabelText("Contraseña"), "demo1234");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Pantalla de pedidos")).toBeInTheDocument();
  });

  it("muestra el error del servidor y se queda en el login", async () => {
    simularApi({ "POST /sesiones": { estado: 401, cuerpo: { error: "Email o contraseña incorrectos" } } });
    pantalla();
    await userEvent.type(screen.getByLabelText("Email"), "ana@feria.test");
    await userEvent.type(screen.getByLabelText("Contraseña"), "mala");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email o contraseña incorrectos");
    await waitFor(() => expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled());
  });
});

describe("Login: privacidad", () => {
  it("no muestra cuentas ni contraseñas de demostración", () => {
    pantalla();
    expect(screen.queryByText(/demo1234|@feria\.test|Cuentas de demostración/)).not.toBeInTheDocument();
  });
});
