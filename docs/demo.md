# Guion de la demo (presencial)

**Problema en una frase:** las cooperativas de la quebrada venden por WhatsApp y pierden el control del stock y de los pedidos.

## Preparación (5 min antes)
```bash
docker start feria-pg          # PostgreSQL
cd api && export DATABASE_URL=postgres://feria:feria@localhost:5433/feria JWT_SECRET="$(openssl rand -hex 24)"
npm run db:reset && npm run dev        # terminal 1
cd web && npm run dev                  # terminal 2 → http://localhost:5173
```
Abrir el navegador en modo celular (360 px).

## Recorrido (≈ 5 min)
1. **Comprador** `ana@feria.test` / `demo1234`: catálogo → ver «Sin stock» → agregar un poncho dos veces → carrito → confirmar.
2. **Cooperativa** `rosa@feria.test`: pedidos recibidos → pasar a *preparado*.
3. Productos: crear «Medias de lana».
4. Ventas: por producto y por mes.
5. Mostrar que un comprador que abre `/ventas` vuelve al catálogo.

## Una decisión técnica
Stock descontado en una transacción con `SELECT … FOR UPDATE`: dos compradores no pueden llevarse la última unidad. Mostrar `api/tests/pedidos.test.ts` (test determinista).

## Un éxito y un error de la IA
- **Éxito:** generó las 11 rutas con tests en minutos (ver `docs/impacto.md`).
- **Error:** el test de concurrencia pasaba aunque se quitara `FOR UPDATE`; lo detectó la prueba de mutación y se agregó otro test.

## Preguntas probables
- *¿Por qué 404 y no 403?* Para no revelar que el recurso existe.
- *¿Qué falta?* Pagos, cancelación de pedidos, límite de intentos de login (README, «Fuera del MVP»).
- *¿Cómo sabés que los tests sirven?* Rompí el código a propósito (9 mutaciones) y fallaron.

## Plan B
Si falla la base: `docker restart feria-pg` y `npm run db:reset`. Si falla todo: capturas en `docs/capturas/`.
