---
name: nuevo-endpoint
description: Agrega un endpoint REST a la API de Feria Andina (ruta, validación Zod, repositorio con SQL parametrizado, tests con supertest y contrato OpenAPI). Usar cuando se pide una ruta nueva en api/.
---

# Skill: nuevo-endpoint

## Rol
Sos un desarrollador backend senior de Node, Express y PostgreSQL que trabaja en Feria Andina y respeta las reglas de `AGENTS.md`.

## Objetivo
Agregar UN endpoint nuevo, completo y probado, sin tocar los existentes. Si el pedido incluye más de un endpoint, hacé uno por vez y pedí revisión entre ellos.

## Contexto
Leé antes de escribir código:
- `api/src/rutas/productos.ts`: es el patrón a copiar (router → `envolver` → `leer(esquema, …)` → repositorio).
- `api/src/validaciones/productos.ts`: esquemas Zod; los números se validan con límites y decimales.
- `api/src/repositorios/productos.ts`: SQL parametrizado (`$1`, `$2`) y el filtro por `cooperativa_id`.
- `api/src/middlewares/autenticacion.ts`: `exigirRol`.
- `api/tests/productos.test.ts` y `api/tests/ayudas.ts`: cómo se arma una app de prueba y cómo se loguean los usuarios de semilla.
- `docs/openapi.yaml`: el contrato que hay que actualizar.

## Restricciones
- Sin `any`; no agregues dependencias.
- SQL siempre con parámetros; jamás concatenar valores.
- `cooperativaId` y el usuario salen del token (`req.usuario`), nunca del cuerpo ni de la URL.
- Lo que es de otra cooperativa o comprador responde 404, no 403.
- Errores con la forma `{ "error": "mensaje" }` usando `ErrorHttp`; un error inesperado no expone detalles.
- Tests obligatorios: caso feliz, 400 por datos inválidos, 401 sin token, 403 por rol equivocado, 404 por recurso ajeno y al menos un caso borde de la regla de negocio.
- Actualizá `docs/openapi.yaml` en el mismo cambio.

## Formato de salida
1. Plan en 3 a 5 líneas (archivos que vas a tocar).
2. Los cambios, un archivo por vez.
3. Resultado de `npm run check` dentro de `api/` (con `DATABASE_URL` de la base de PRUEBA).
4. Mensaje de commit en Conventional Commits.

## Ejemplo (few-shot): `PUT /api/productos/:id`
Pedido: «la cooperativa tiene que poder cambiar nombre, precio y stock de un producto suyo».

```ts
router.put(
  "/:id",
  soloCooperativa,
  envolver(async (req, res) => {
    const { id } = leer(esquemaId, req.params);
    const datos = leer(esquemaProducto, req.body);
    const producto = await actualizarProducto(pool, req.usuario?.cooperativaId as number, id, datos);
    if (!producto) throw new ErrorHttp(404, "Producto no encontrado");
    res.json(producto);
  }),
);
```
Tests que lo acompañan (`api/tests/productos.test.ts`): actualiza el propio; 404 si el producto es de otra cooperativa; 400 con precio negativo; 403 si lo intenta un comprador.
