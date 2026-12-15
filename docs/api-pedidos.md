# API de Feria Andina · diseño

> Estado: **aprobado para construir el MVP**. Las decisiones de la sección 1 quedan registradas en `docs/bitacora.md`.

## 1. Modelo de datos (PostgreSQL)
| Tabla | Columnas |
|---|---|
| `cooperativas` | `id`, `nombre` |
| `usuarios` | `id`, `email` único, `password_hash`, `rol` (`cooperativa` \| `comprador`), `cooperativa_id` (obligatorio solo para rol `cooperativa`) |
| `productos` | `id`, `cooperativa_id`, `nombre`, `precio NUMERIC(10,2) >= 0`, `stock INTEGER >= 0`, `activo` |
| `pedidos` | `id`, `cooperativa_id`, `comprador_id`, `estado` (`recibido` \| `preparado` \| `entregado`), `creado_en`, `actualizado_en` |
| `pedido_items` | `pedido_id`, `producto_id`, `cantidad > 0`, `precio_unitario >= 0` |

Decisiones propuestas:
- El precio se copia en `pedido_items.precio_unitario`: un cambio de precio no altera pedidos viejos.
- Cada pedido es de una sola cooperativa.
- El stock se descuenta al crear el pedido, dentro de una transacción.
- No hay cancelación (el MVP no la pide).
- Un producto se da de baja con `activo = false`, para no romper pedidos anteriores.
- El MVP no aplica descuentos en los pedidos: el brief no dice quién los define.
- Las ventas (`GET /api/ventas`) suman todos los pedidos de la cooperativa, porque el stock se descuenta al crearlos y no existe cancelación.
- Las cuentas se cargan con datos de prueba: el MVP no tiene registro de usuarios.

## 2. Endpoints
| Método y ruta | Quién | Body / parámetros | Éxito | Errores |
|---|---|---|---|---|
| `POST /api/sesiones` | todos | `{ email, password }` | 200 `{ token, rol }` | 400, 401 |
| `GET /api/cooperativas` | autenticado | | 200 | 401 |
| `GET /api/productos` | autenticado | `cooperativaId` (obligatorio), `pagina` | 200, 20 por página | 400, 401 |
| `POST /api/productos` | cooperativa | `{ nombre, precio, stock }` | 201 | 400, 401, 403 |
| `PUT /api/productos/:id` | cooperativa dueña | `{ nombre, precio, stock }` | 200 | 400, 401, 403, 404 |
| `DELETE /api/productos/:id` | cooperativa dueña | | 204 | 401, 403, 404 |
| `POST /api/pedidos` | comprador | `{ cooperativaId, items: [{ productoId, cantidad }] }` | 201 | 400, 401, 403, 404, 409 |
| `GET /api/pedidos` | ambos (solo los propios) | | 200 | 401 |
| `GET /api/pedidos/:id` | ambos (solo los propios) | | 200 | 401, 404 |
| `PATCH /api/pedidos/:id/estado` | cooperativa dueña | `{ estado }` | 200 | 400, 401, 403, 404, 409 |
| `GET /api/ventas` | cooperativa | `agrupar` = `producto` \| `mes` | 200 | 400, 401, 403 |

## 3. Estructura en Express
```
api/src/
├── rutas/          # definen método, ruta y permisos
├── controladores/  # leen la petición y arman la respuesta
├── servicios/      # reglas de negocio y transacciones
├── repositorios/   # SQL parametrizado
├── validaciones/   # esquemas de entrada
├── middlewares/    # autenticación, rol y errores
└── db/             # conexión, esquema y datos de prueba
```

## 4. Validaciones y errores
Formato: `{ "error": "mensaje" }`.

| Caso | Código |
|---|---|
| Datos faltantes o inválidos, `items` vacío, producto repetido, `cantidad` no entera o menor que 1 | 400 |
| Sin token, token inválido o credenciales incorrectas | 401 |
| Rol equivocado | 403 |
| Recurso inexistente **o de otra cooperativa o comprador** | 404 |
| Stock insuficiente, o salto de estado no permitido (solo recibido → preparado → entregado) | 409 |
| Error inesperado (sin detalles internos) | 500 |
