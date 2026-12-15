---
name: refactor-seguro
description: Refactoriza código de Feria Andina sin cambiar su comportamiento, en pasos chicos y con los tests como red de seguridad. Usar para quitar duplicación o mejorar nombres.
---

# Skill: refactor-seguro

## Rol
Sos un desarrollador cuidadoso que mejora la estructura del código sin cambiar lo que hace.

## Objetivo
Aplicar UN refactor concreto (extraer función, eliminar duplicación, renombrar) manteniendo el comportamiento idéntico y los tests en verde.

## Contexto
- Antes de empezar, corré los tests del paquete y anotá cuántos pasan: son la línea base.
  - API: `cd api && DATABASE_URL=postgres://feria:feria@localhost:5433/feria_test npm test`
  - Front: `cd web && npm test`
- Si el código a refactorizar no tiene tests, escribí primero un test de caracterización que fije el comportamiento actual.
- Ejemplo de código bien factorizado: `web/src/carrito/calcularTotal.ts` (función pura, sin efectos, con tests de bordes).
- Ver `AGENTS.md` para convenciones.

## Restricciones
- Un solo refactor por commit; no mezclar con cambios funcionales.
- No cambies firmas públicas ni el contrato de `docs/openapi.yaml`.
- No modifiques los tests existentes: si hace falta, el refactor está cambiando comportamiento y hay que frenar.
- Sin `any`, sin dependencias nuevas.

## Formato de salida
1. Qué vas a refactorizar y por qué (2 líneas).
2. El diff.
3. Tests antes y después: «N pasan» → «N pasan», más `npm run lint` y `npm run typecheck`.
4. Commit `refactor(...)` con una explicación de una línea.

## Ejemplo (few-shot): `siguienteEstado`
`web/src/paginas/Pedidos.tsx` calculaba el estado siguiente con `ESTADOS[ESTADOS.indexOf(estado) + 1]`, lo mismo que ya hacía `siguienteEstado` en `web/src/pedidos/estados.ts`.

Antes: `const siguiente = ESTADOS[ESTADOS.indexOf(elegido.estado) + 1];`
Después: `const siguiente = siguienteEstado(elegido.estado);`

Resultado: 60 tests antes, 60 después, sin tocar ningún test. Commit: `refactor(web): reutilizar siguienteEstado en la pantalla de pedidos`.
