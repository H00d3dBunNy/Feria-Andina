import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TarjetaProducto } from "../componentes/TarjetaProducto";
import comunes from "../estilos/comunes.module.css";
import { formatearPesos } from "../formato";
import { agregar, seleccionarCantidadTotal, seleccionarTotal } from "../store/carritoSlice";
import { cargarCooperativas, cargarProductos } from "../store/catalogoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import estilos from "./Catalogo.module.css";

export function Catalogo() {
  const dispatch = useAppDispatch();
  const { cooperativas, productos, total, porPagina, cargando, error } = useAppSelector((estado) => estado.catalogo);
  const carrito = useAppSelector((estado) => estado.carrito);
  const cantidad = useAppSelector(seleccionarCantidadTotal);
  const totalCarrito = useAppSelector(seleccionarTotal);
  const [eleccion, setEleccion] = useState<number | null>(null);
  const [pagina, setPagina] = useState(1);

  const cooperativaId = eleccion ?? carrito.cooperativaId ?? cooperativas[0]?.id ?? null;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  useEffect(() => {
    void dispatch(cargarCooperativas());
  }, [dispatch]);

  useEffect(() => {
    if (cooperativaId !== null) {
      void dispatch(cargarProductos({ cooperativaId, pagina }));
    }
  }, [dispatch, cooperativaId, pagina]);

  return (
    <main className={comunes.pagina}>
      <h1>Catálogo</h1>

      <div className={`${comunes.campo} ${estilos.selector}`}>
        <label htmlFor="cooperativa">Cooperativa</label>
        <select
          id="cooperativa"
          value={cooperativaId ?? ""}
          onChange={(e) => {
            setEleccion(Number(e.target.value));
            setPagina(1);
          }}
        >
          {cooperativas.map((cooperativa) => (
            <option key={cooperativa.id} value={cooperativa.id}>
              {cooperativa.nombre}
            </option>
          ))}
        </select>
      </div>

      {carrito.vaciadoPorCambio && (
        <p role="status" className={comunes.error}>
          Cada pedido es de una sola cooperativa: vaciamos tu carrito anterior.
        </p>
      )}
      {error && (
        <p role="alert" className={comunes.error}>
          {error}
        </p>
      )}
      {cargando && <p role="status">Cargando productos…</p>}
      {!cargando && !error && productos.length === 0 && <p className={comunes.vacio}>Esta cooperativa todavía no tiene productos.</p>}

      <div className={comunes.grilla}>
        {productos.map((producto) => (
          <TarjetaProducto
            key={producto.id}
            producto={producto}
            enCarrito={carrito.items.find((item) => item.productoId === producto.id)?.cantidad ?? 0}
            onAgregar={(elegido) => dispatch(agregar(elegido))}
          />
        ))}
      </div>

      {totalPaginas > 1 && (
        <nav className={estilos.paginacion} aria-label="Páginas del catálogo">
          <button type="button" className={`${comunes.boton} ${comunes.secundario}`} disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
            Anterior
          </button>
          <span>
            Página {pagina} de {totalPaginas}
          </span>
          <button
            type="button"
            className={`${comunes.boton} ${comunes.secundario}`}
            disabled={pagina >= totalPaginas}
            onClick={() => setPagina(pagina + 1)}
          >
            Siguiente
          </button>
        </nav>
      )}

      {cantidad > 0 && (
        <div className={estilos.resumen}>
          <span>
            {cantidad} {cantidad === 1 ? "producto" : "productos"} · {formatearPesos(totalCarrito)}
          </span>
          <Link to="/carrito">Ver carrito</Link>
        </div>
      )}
    </main>
  );
}
