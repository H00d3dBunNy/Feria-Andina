import { NavLink } from "react-router-dom";
import { cerrarSesion } from "../store/sesionSlice";
import { seleccionarCantidadTotal } from "../store/carritoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import estilos from "./Barra.module.css";

export function Barra() {
  const dispatch = useAppDispatch();
  const sesion = useAppSelector((estado) => estado.sesion.sesion);
  const cantidad = useAppSelector(seleccionarCantidadTotal);

  if (!sesion) return null;

  return (
    <>
      <header className={estilos.cabecera}>
        <strong>Feria Andina</strong>
        <span>
          {sesion.email} · {sesion.rol}
        </span>
      </header>
      <nav className={estilos.barra} aria-label="Principal">
        {sesion.rol === "comprador" ? (
          <>
            <NavLink to="/catalogo">Catálogo</NavLink>
            <NavLink to="/carrito">
              Carrito
              {cantidad > 0 && <span className={estilos.insignia}>{cantidad}</span>}
            </NavLink>
            <NavLink to="/pedidos">Mis pedidos</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/pedidos">Pedidos</NavLink>
            <NavLink to="/productos">Productos</NavLink>
            <NavLink to="/ventas">Ventas</NavLink>
          </>
        )}
        <button type="button" onClick={() => dispatch(cerrarSesion())}>
          Salir
        </button>
      </nav>
    </>
  );
}
