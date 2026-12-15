import { useState } from "react";
import { Link } from "react-router-dom";
import comunes from "../estilos/comunes.module.css";
import { formatearPesos } from "../formato";
import { cambiarCantidad, quitar, seleccionarTotal } from "../store/carritoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { crearPedido, limpiarErrorEnvio } from "../store/pedidosSlice";
import estilos from "./Carrito.module.css";

export function Carrito() {
  const dispatch = useAppDispatch();
  const { cooperativaId, items } = useAppSelector((estado) => estado.carrito);
  const total = useAppSelector(seleccionarTotal);
  const { enviando, errorEnvio } = useAppSelector((estado) => estado.pedidos);
  const [confirmado, setConfirmado] = useState<number | null>(null);

  const confirmar = async () => {
    if (cooperativaId === null) return;
    dispatch(limpiarErrorEnvio());
    const resultado = await dispatch(
      crearPedido({ cooperativaId, items: items.map(({ productoId, cantidad }) => ({ productoId, cantidad })) }),
    );
    if (crearPedido.fulfilled.match(resultado)) {
      setConfirmado(resultado.payload.id);
    }
  };

  if (confirmado !== null) {
    return (
      <main className={comunes.pagina}>
        <h1>Carrito</h1>
        <p role="status" className={comunes.exito}>
          ¡Pedido #{confirmado} confirmado! La cooperativa lo va a preparar.
        </p>
        <div className={comunes.fila}>
          <Link to="/pedidos">Ver mis pedidos</Link>
          <Link to="/catalogo">Seguir comprando</Link>
        </div>
      </main>
    );
  }

  return (
    <main className={comunes.pagina}>
      <h1>Carrito</h1>
      {errorEnvio && (
        <p role="alert" className={comunes.error}>
          {errorEnvio}
        </p>
      )}
      {items.length === 0 ? (
        <p className={comunes.vacio}>
          Tu carrito está vacío. <Link to="/catalogo">Ir al catálogo</Link>
        </p>
      ) : (
        <>
          <ul className={estilos.lista}>
            {items.map((item) => (
              <li key={item.productoId} className={estilos.item}>
                <h2>{item.nombre}</h2>
                <p>
                  {formatearPesos(item.precio)} · stock disponible: {item.stock}
                </p>
                <div className={estilos.cantidad}>
                  <button
                    type="button"
                    aria-label={`Quitar una unidad de ${item.nombre}`}
                    onClick={() => dispatch(cambiarCantidad({ productoId: item.productoId, cantidad: item.cantidad - 1 }))}
                  >
                    −
                  </button>
                  <span aria-live="polite">{item.cantidad}</span>
                  <button
                    type="button"
                    aria-label={`Agregar una unidad de ${item.nombre}`}
                    disabled={item.cantidad >= item.stock}
                    onClick={() => dispatch(cambiarCantidad({ productoId: item.productoId, cantidad: item.cantidad + 1 }))}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className={`${comunes.boton} ${comunes.secundario}`}
                    onClick={() => dispatch(quitar(item.productoId))}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className={estilos.total}>Total: {formatearPesos(total)}</p>
          <button type="button" className={comunes.boton} disabled={enviando} onClick={() => void confirmar()}>
            {enviando ? "Confirmando…" : "Confirmar pedido"}
          </button>
        </>
      )}
    </main>
  );
}
