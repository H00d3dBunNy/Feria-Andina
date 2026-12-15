import type { Pedido } from "../api/tipos";
import comunes from "../estilos/comunes.module.css";
import { formatearFecha, formatearPesos } from "../formato";
import { ETIQUETA, siguienteEstado } from "../pedidos/estados";
import { InsigniaEstado } from "./InsigniaEstado";
import estilos from "./TarjetaPedido.module.css";

interface Props {
  pedido: Pedido;
  /** Si se pasa, la tarjeta muestra el botón para avanzar al estado siguiente. */
  onAvanzar?: (pedido: Pedido) => void;
}

export function TarjetaPedido({ pedido, onAvanzar }: Props) {
  const siguiente = siguienteEstado(pedido.estado);

  return (
    <article className={estilos.tarjeta}>
      <div className={estilos.encabezado}>
        <h3>Pedido #{pedido.id}</h3>
        <InsigniaEstado estado={pedido.estado} />
      </div>
      <span className={estilos.fecha}>{formatearFecha(pedido.creadoEn)}</span>
      <ul className={estilos.items}>
        {pedido.items.map((item) => (
          <li key={item.productoId}>
            {item.cantidad} × {item.nombre} ({formatearPesos(item.precioUnitario)})
          </li>
        ))}
      </ul>
      <p className={estilos.total}>Total: {formatearPesos(pedido.total)}</p>
      {onAvanzar && siguiente && (
        <button type="button" className={comunes.boton} onClick={() => onAvanzar(pedido)}>
          Marcar como {ETIQUETA[siguiente].toLowerCase()}
        </button>
      )}
    </article>
  );
}
