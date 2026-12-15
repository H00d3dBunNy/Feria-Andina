import type { Producto } from "../api/tipos";
import comunes from "../estilos/comunes.module.css";
import { formatearPesos } from "../formato";
import estilos from "./TarjetaProducto.module.css";

interface Props {
  producto: Producto;
  /** Unidades de este producto que ya están en el carrito. */
  enCarrito?: number;
  onAgregar?: (producto: Producto) => void;
}

export function TarjetaProducto({ producto, enCarrito = 0, onAgregar }: Props) {
  const sinStock = producto.stock === 0;
  const alLimite = enCarrito >= producto.stock;

  return (
    <article className={estilos.tarjeta}>
      <h3 className={estilos.nombre}>{producto.nombre}</h3>
      <span className={estilos.precio}>{formatearPesos(producto.precio)}</span>
      {sinStock ? (
        <span className={estilos.sinStock}>Sin stock</span>
      ) : (
        <span className={estilos.stock}>
          Stock: {producto.stock}
          {enCarrito > 0 && ` · en tu carrito: ${enCarrito}`}
        </span>
      )}
      {onAgregar && (
        <button
          type="button"
          className={comunes.boton}
          disabled={sinStock || alLimite}
          onClick={() => onAgregar(producto)}
        >
          {alLimite && !sinStock ? "Máximo en el carrito" : "Agregar al carrito"}
        </button>
      )}
    </article>
  );
}
