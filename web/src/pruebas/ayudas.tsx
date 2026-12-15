import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import type { Rol, Sesion } from "../api/tipos";
import { crearStore, type RootState } from "../store";

export function sesionDe(rol: Rol): Sesion {
  return rol === "cooperativa"
    ? { token: "token-prueba", rol, cooperativaId: 1, email: "rosa@feria.test" }
    : { token: "token-prueba", rol, cooperativaId: null, email: "ana@feria.test" };
}

export function renderConStore(ui: ReactElement, opciones: { ruta?: string; estado?: Partial<RootState> } = {}) {
  const store = crearStore(opciones.estado);
  const resultado = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[opciones.ruta ?? "/"]}>{ui}</MemoryRouter>
    </Provider>,
  );
  return { store, ...resultado };
}

export function estadoConSesion(rol: Rol): Partial<RootState> {
  return { sesion: { sesion: sesionDe(rol), cargando: false, error: null } };
}

type Respuesta = { estado?: number; cuerpo?: unknown };
type Manejador = Respuesta | ((cuerpo: unknown) => Respuesta);

/** Reemplaza fetch: cada clave es "MÉTODO /ruta" (sin /api) y devuelve la respuesta simulada. */
export function simularApi(rutas: Record<string, Manejador>) {
  const llamadas: { ruta: string; metodo: string; cuerpo: unknown; autorizacion: string | null }[] = [];
  const falso = vi.fn(async (url: string, init?: RequestInit) => {
    const metodo = init?.method ?? "GET";
    const ruta = url.replace(/^\/api/, "");
    const cuerpo = init?.body ? JSON.parse(init.body as string) : undefined;
    const autorizacion = new Headers(init?.headers).get("Authorization");
    llamadas.push({ ruta, metodo, cuerpo, autorizacion });
    const manejador = rutas[`${metodo} ${ruta.split("?")[0]}`];
    if (!manejador) return new Response(JSON.stringify({ error: `Sin simulación para ${metodo} ${ruta}` }), { status: 500 });
    const { estado = 200, cuerpo: respuesta } = typeof manejador === "function" ? manejador(cuerpo) : manejador;
    return new Response(respuesta === undefined ? null : JSON.stringify(respuesta), { status: estado });
  });
  vi.stubGlobal("fetch", falso);
  return { llamadas, fetch: falso };
}
