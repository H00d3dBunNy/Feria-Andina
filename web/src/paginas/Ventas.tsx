import { useEffect } from "react";
import type { Agrupacion } from "../api/tipos";
import comunes from "../estilos/comunes.module.css";
import { formatearMes, formatearPesos } from "../formato";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { cargarVentas } from "../store/ventasSlice";
import estilos from "./Ventas.module.css";

const OPCIONES: { valor: Agrupacion; texto: string }[] = [
  { valor: "producto", texto: "Por producto" },
  { valor: "mes", texto: "Por mes" },
];

export function Ventas() {
  const dispatch = useAppDispatch();
  const { agrupacion, filas, cargando, error } = useAppSelector((estado) => estado.ventas);

  useEffect(() => {
    void dispatch(cargarVentas("producto"));
  }, [dispatch]);

  const mayor = Math.max(...filas.map((fila) => fila.monto), 1);
  const totalMonto = filas.reduce((suma, fila) => suma + fila.monto, 0);
  const totalUnidades = filas.reduce((suma, fila) => suma + fila.unidades, 0);

  return (
    <main className={comunes.pagina}>
      <h1>Ventas</h1>
      <div className={comunes.fila} role="group" aria-label="Agrupar ventas">
        {OPCIONES.map((opcion) => (
          <button
            key={opcion.valor}
            type="button"
            className={`${comunes.boton} ${agrupacion === opcion.valor ? "" : comunes.secundario}`}
            aria-pressed={agrupacion === opcion.valor}
            onClick={() => void dispatch(cargarVentas(opcion.valor))}
          >
            {opcion.texto}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className={comunes.error}>
          {error}
        </p>
      )}
      {cargando && <p role="status">Cargando ventas…</p>}
      {!cargando && !error && filas.length === 0 && <p className={comunes.vacio}>Todavía no hay ventas.</p>}

      {filas.length > 0 && (
        <>
          <div className={estilos.contenedorTabla}>
          <table className={estilos.tabla}>
            <caption className="visually-hidden">Ventas {agrupacion === "producto" ? "por producto" : "por mes"}</caption>
            <thead>
              <tr>
                <th scope="col">{agrupacion === "producto" ? "Producto" : "Mes"}</th>
                <th scope="col">Unidades</th>
                <th scope="col">Monto</th>
                <th scope="col" className={estilos.columnaGrafico}>
                  <span className="visually-hidden">Proporción</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila.clave}>
                  <td>{agrupacion === "mes" ? formatearMes(fila.clave) : fila.clave}</td>
                  <td>{fila.unidades}</td>
                  <td>{formatearPesos(fila.monto)}</td>
                  <td className={estilos.columnaGrafico}>
                    <span className={estilos.barra} style={{ width: `${(fila.monto / mayor) * 100}%` }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <p className={estilos.totales}>
            Total: {totalUnidades} unidades · {formatearPesos(totalMonto)}
          </p>
        </>
      )}
    </main>
  );
}
