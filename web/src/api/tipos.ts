export type Rol = "cooperativa" | "comprador";
export type Estado = "recibido" | "preparado" | "entregado";

export interface Sesion {
  token: string;
  rol: Rol;
  cooperativaId: number | null;
  email: string;
}

export interface Cooperativa {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface ProductoEntrada {
  nombre: string;
  precio: number;
  stock: number;
}

export interface PaginaProductos {
  pagina: number;
  porPagina: number;
  total: number;
  productos: Producto[];
}

export interface ItemPedido {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  compradorId: number;
  estado: Estado;
  creadoEn: string;
  total: number;
  items: ItemPedido[];
}

export interface PedidoEntrada {
  cooperativaId: number;
  items: { productoId: number; cantidad: number }[];
}

export interface Venta {
  clave: string;
  unidades: number;
  monto: number;
}

export type Agrupacion = "producto" | "mes";

/** Error que las acciones devuelven al fallar: texto para mostrar y código HTTP. */
export interface ErrorAplicacion {
  mensaje: string;
  estado: number;
}
