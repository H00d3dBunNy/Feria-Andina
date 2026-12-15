import { combineReducers, configureStore } from "@reduxjs/toolkit";
import carrito from "./carritoSlice";
import catalogo from "./catalogoSlice";
import pedidos from "./pedidosSlice";
import sesion, { guardarSesion } from "./sesionSlice";
import ventas from "./ventasSlice";

const reducerRaiz = combineReducers({ sesion, catalogo, carrito, pedidos, ventas });

export type RootState = ReturnType<typeof reducerRaiz>;

export function crearStore(estadoInicial?: Partial<RootState>) {
  return configureStore({ reducer: reducerRaiz, preloadedState: estadoInicial });
}

export type AppStore = ReturnType<typeof crearStore>;
export type AppDispatch = AppStore["dispatch"];

export const store = crearStore();
store.subscribe(() => guardarSesion(store.getState().sesion.sesion));
