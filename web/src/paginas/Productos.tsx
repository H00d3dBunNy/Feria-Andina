import { useEffect, useState, type FormEvent } from "react";
import type { Producto } from "../api/tipos";
import { TarjetaProducto } from "../componentes/TarjetaProducto";
import comunes from "../estilos/comunes.module.css";
import { cargarProductos, darDeBajaProducto, guardarProducto } from "../store/catalogoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import estilos from "./Productos.module.css";

interface Formulario {
  nombre: string;
  precio: string;
  stock: string;
}

const VACIO: Formulario = { nombre: "", precio: "", stock: "" };

/** Devuelve el mensaje de error del formulario, o los datos ya convertidos si son válidos. */
export function validarFormulario(datos: Formulario) {
  const nombre = datos.nombre.trim();
  const precio = Number(datos.precio.replace(",", "."));
  const stock = Number(datos.stock);
  if (!nombre) return { error: "El nombre es obligatorio." };
  if (nombre.length > 120) return { error: "El nombre puede tener hasta 120 caracteres." };
  if (datos.precio.trim() === "" || !Number.isFinite(precio) || precio < 0) return { error: "El precio tiene que ser un número igual o mayor que 0." };
  if (Math.abs(precio * 100 - Math.round(precio * 100)) > 1e-6) return { error: "El precio admite hasta 2 decimales." };
  if (datos.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) return { error: "El stock tiene que ser un número entero igual o mayor que 0." };
  return { producto: { nombre, precio, stock } };
}

export function Productos() {
  const dispatch = useAppDispatch();
  const cooperativaId = useAppSelector((estado) => estado.sesion.sesion?.cooperativaId ?? null);
  const { productos, total, porPagina, cargando, error } = useAppSelector((estado) => estado.catalogo);
  const [pagina, setPagina] = useState(1);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [formulario, setFormulario] = useState<Formulario>(VACIO);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  useEffect(() => {
    if (cooperativaId !== null) void dispatch(cargarProductos({ cooperativaId, pagina }));
  }, [dispatch, cooperativaId, pagina]);

  const recargar = () => {
    if (cooperativaId !== null) void dispatch(cargarProductos({ cooperativaId, pagina }));
  };

  const empezarEdicion = (producto: Producto) => {
    setEditando(producto);
    setFormulario({ nombre: producto.nombre, precio: String(producto.precio), stock: String(producto.stock) });
    setErrorFormulario(null);
  };

  const cancelar = () => {
    setEditando(null);
    setFormulario(VACIO);
    setErrorFormulario(null);
  };

  const guardar = async (evento: FormEvent) => {
    evento.preventDefault();
    const resultado = validarFormulario(formulario);
    if (!resultado.producto) {
      setErrorFormulario(resultado.error ?? "Datos inválidos");
      return;
    }
    const accion = await dispatch(guardarProducto({ id: editando?.id, producto: resultado.producto }));
    if (guardarProducto.fulfilled.match(accion)) {
      cancelar();
      recargar();
    } else {
      setErrorFormulario(accion.payload?.mensaje ?? "No se pudo guardar el producto");
    }
  };

  const darDeBaja = async (producto: Producto) => {
    if (!window.confirm(`¿Dar de baja "${producto.nombre}"?`)) return;
    const accion = await dispatch(darDeBajaProducto(producto.id));
    if (darDeBajaProducto.fulfilled.match(accion)) recargar();
  };

  return (
    <main className={comunes.pagina}>
      <h1>Mis productos</h1>

      <form className={estilos.formulario} onSubmit={(e) => void guardar(e)} noValidate>
        <h2>{editando ? `Editar "${editando.nombre}"` : "Agregar producto"}</h2>
        {errorFormulario && (
          <p role="alert" className={comunes.error}>
            {errorFormulario}
          </p>
        )}
        <div className={comunes.campo}>
          <label htmlFor="nombre">Nombre</label>
          <input id="nombre" value={formulario.nombre} onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })} />
        </div>
        <div className={comunes.campo}>
          <label htmlFor="precio">Precio (en pesos)</label>
          <input id="precio" inputMode="decimal" value={formulario.precio} onChange={(e) => setFormulario({ ...formulario, precio: e.target.value })} />
        </div>
        <div className={comunes.campo}>
          <label htmlFor="stock">Stock</label>
          <input id="stock" inputMode="numeric" value={formulario.stock} onChange={(e) => setFormulario({ ...formulario, stock: e.target.value })} />
        </div>
        <div className={estilos.acciones}>
          <button type="submit" className={comunes.boton}>
            {editando ? "Guardar cambios" : "Agregar producto"}
          </button>
          {editando && (
            <button type="button" className={`${comunes.boton} ${comunes.secundario}`} onClick={cancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && (
        <p role="alert" className={comunes.error}>
          {error}
        </p>
      )}
      {cargando && <p role="status">Cargando productos…</p>}
      {!cargando && productos.length === 0 && <p className={comunes.vacio}>Todavía no cargaste productos.</p>}

      <div className={comunes.grilla}>
        {productos.map((producto) => (
          <div key={producto.id}>
            <TarjetaProducto producto={producto} />
            <div className={estilos.acciones}>
              <button type="button" className={`${comunes.boton} ${comunes.secundario}`} onClick={() => empezarEdicion(producto)}>
                Editar
              </button>
              <button type="button" className={`${comunes.boton} ${comunes.peligro}`} onClick={() => void darDeBaja(producto)}>
                Dar de baja
              </button>
            </div>
          </div>
        ))}
      </div>

      {totalPaginas > 1 && (
        <div className={comunes.fila}>
          <button type="button" className={`${comunes.boton} ${comunes.secundario}`} disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
            Anterior
          </button>
          <span>
            Página {pagina} de {totalPaginas}
          </span>
          <button type="button" className={`${comunes.boton} ${comunes.secundario}`} disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}>
            Siguiente
          </button>
        </div>
      )}
    </main>
  );
}
