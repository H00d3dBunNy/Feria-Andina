# Cheatsheet: trabajar con IA en Feria Andina

## 5 prompts / skills que usamos
1. **`nuevo-endpoint`** (`.agents/skills/`): ruta + Zod + SQL parametrizado + tests + OpenAPI.
2. **`debug-error`**: reproducir → hipótesis → causa raíz → arreglo mínimo con test.
3. **`refactor-seguro`**: refactor con la misma cantidad de tests antes y después.
4. **`/describir-pr`** (`.claude/commands/`): descripción de PR desde commits y diff.
5. **Prompt de revisión crítica:** «¿Qué caso borde rompe esto? Mostrame un test que falle sin tu protección».

## Comandos (Node 22: `nvm use`)
| | api/ | web/ |
|---|---|---|
| Instalar | `npm ci` | `npm ci` |
| Desarrollo | `npm run dev` | `npm run dev` |
| Todo (lint+tipos+tests) | `npm run check` | `npm run check` |
| Datos de demo | `npm run db:reset` | — |
| Build | — | `npm run build` |

Los tests de `api/` necesitan `DATABASE_URL` de una base de **prueba**.

## Reglas de AGENTS.md
Sin `any` · SQL parametrizado · ids del token, no del cuerpo · errores `{ "error": … }` · sin dependencias nuevas sin avisar · sin `.env` · sin `push --force` · no borrar tests.

## Errores típicos de la IA
Tests que no prueban lo que dicen · versiones inexistentes o incompatibles · casos borde olvidados (stock 0, claves inválidas) · seguridad «de adorno» · decir que verificó algo que no corrió.

## Cuándo NO usar IA
Decidir el alcance o las reglas del negocio · manejar secretos o contraseñas · aprobar cambios sin leerlos · operaciones irreversibles (borrar ramas, `push --force`).

## Antes de aceptar un cambio
Leí el diff · corrí `npm run check` · probé el caso borde · rompí el código a propósito y los tests fallaron.
