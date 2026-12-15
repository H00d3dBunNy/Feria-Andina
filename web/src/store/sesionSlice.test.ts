import { afterEach, describe, expect, it, vi } from "vitest";
import { simularApi } from "../pruebas/ayudas";
import { cargarPedidos } from "./pedidosSlice";
import { crearStore } from "./index";
import { cerrarSesion, iniciarSesion } from "./sesionSlice";

afterEach(() => vi.unstubAllGlobals());

describe("sesión", () => {
  it("guarda la sesión al iniciar con credenciales válidas", async () => {
    const api = simularApi({
      "POST /sesiones": { cuerpo: { token: "abc", rol: "comprador", cooperativaId: null, email: "ana@feria.test" } },
    });
    const store = crearStore();
    await store.dispatch(iniciarSesion({ email: "ana@feria.test", password: "x" }));
    expect(store.getState().sesion.sesion).toMatchObject({ token: "abc", rol: "comprador" });
    expect(api.llamadas[0]?.cuerpo).toEqual({ email: "ana@feria.test", password: "x" });
  });

  it("muestra el mensaje del servidor si las credenciales son incorrectas", async () => {
    simularApi({ "POST /sesiones": { estado: 401, cuerpo: { error: "Email o contraseña incorrectos" } } });
    const store = crearStore();
    await store.dispatch(iniciarSesion({ email: "ana@feria.test", password: "mal" }));
    expect(store.getState().sesion).toMatchObject({ sesion: null, error: "Email o contraseña incorrectos", cargando: false });
  });

  it("avisa si no hay conexión con el servidor", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("fallo de red")));
    const store = crearStore();
    await store.dispatch(iniciarSesion({ email: "a@b.c", password: "x" }));
    expect(store.getState().sesion.error).toMatch(/No se pudo conectar/);
  });

  it("cierra la sesión si el servidor rechaza el token en otro pedido", async () => {
    simularApi({ "GET /pedidos": { estado: 401, cuerpo: { error: "Sesión inválida o vencida" } } });
    const store = crearStore({ sesion: { sesion: { token: "viejo", rol: "comprador", cooperativaId: null, email: "a@b.c" }, cargando: false, error: null } });
    await store.dispatch(cargarPedidos());
    expect(store.getState().sesion.sesion).toBeNull();
    expect(store.getState().sesion.error).toMatch(/venció/);
  });

  it("cerrarSesion borra la sesión guardada", async () => {
    simularApi({ "POST /sesiones": { cuerpo: { token: "abc", rol: "comprador", cooperativaId: null, email: "a@b.c" } } });
    const store = crearStore();
    await store.dispatch(iniciarSesion({ email: "a@b.c", password: "x" }));
    store.dispatch(cerrarSesion());
    expect(store.getState().sesion.sesion).toBeNull();
  });
});
