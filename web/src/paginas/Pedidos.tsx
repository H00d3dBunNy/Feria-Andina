import { useEffect, useState } from "react";
import type { Estado } from "../api/tipos";
import { TarjetaPedido } from "../componentes/TarjetaPedido";
import comunes from "../estilos/comunes.module.css";
import { ESTADOS, ETIQUETA, siguienteEstado } from "../pedidos/estados";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { cambiarEstadoPedido, cargarPedidos } from "../store/pedidosSlice";
import estilos from "./Pedidos.module.css";

export function Pedidos() {
  const dispatch = useAppDispatch();
  const rol = useAppSelector((estado) => estado.sesion.sesion?.rol);
  const { lista, cargando, error } = useAppSelector((estado) => estado.pedidos);
  const [filtro, setFiltro] = useState<Estado | null>(null);
  const esCooperativa = rol === "cooperativa";

  useEffect(() => {
    void dispatch(cargarPedidos());
  }, [dispatch]);

  const visibles = filtro ? lista.filter((pedido) => pedido.estado === filtro) : lista;

  return (
    <main className={comunes.pagina}>
      <h1>{esCooperativa ? "Pedidos recibidos" : "Mis pedidos"}</h1>

      {esCooperativa && (
        <div className={estilos.filtros} role="group" aria-label="Filtrar por estado">
          <button type="button" className={`${comunes.boton} ${comunes.secundario}`} aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
            Todos
          </button>
          {ESTADOS.map((estado) => (
            <button
              key={estado}
              type="button"
              className={`${comunes.boton} ${comunes.secundario}`}
              aria-pressed={filtro === estado}
              onClick={() => setFiltro(estado)}
            >
              {ETIQUETA[estado]}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className={comunes.error}>
          {error}
        </p>
      )}
      {cargando && <p role="status">Cargando pedidos…</p>}
      {!cargando && visibles.length === 0 && <p className={comunes.vacio}>No hay pedidos para mostrar.</p>}

      <div className={comunes.grilla}>
        {visibles.map((pedido) => (
          <TarjetaPedido
            key={pedido.id}
            pedido={pedido}
            onAvanzar={
              esCooperativa
                ? (elegido) => {
                    const siguiente = siguienteEstado(elegido.estado);
                    if (siguiente) void dispatch(cambiarEstadoPedido({ id: elegido.id, estado: siguiente }));
                  }
                : undefined
            }
          />
        ))}
      </div>
    </main>
  );
}
