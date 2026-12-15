# Feria Andina · instrucciones para agentes de IA

## Stack
- Front: React + TypeScript + Redux Toolkit + Vite (`/web`)
- Back: Node + Express + PostgreSQL (`/api`)
- Node.js 22 (ver `web/.nvmrc`; usar `nvm use`), npm.

## Estructura
```
api/src/  rutas → controladores en rutas/ → servicios/ (reglas) → repositorios/ (SQL) · validaciones/ · middlewares/ · db/
web/src/  paginas/ · componentes/ · store/ (slices de Redux Toolkit) · api/ (cliente) · carrito/ (calcularTotal)
docs/     openapi.yaml (contrato), api-pedidos.md (diseño), plan, bitácora, impacto, cheatsheet
```

## Comandos (dentro de `web/` o `api/`)
| Acción | Comando |
|---|---|
| Instalar dependencias | `npm ci` |
| Desarrollo | `npm run dev` (la API necesita `DATABASE_URL` y `JWT_SECRET`) |
| Tests | `npm test` (los de `api/` necesitan `DATABASE_URL` de una base de PRUEBA) |
| Lint | `npm run lint` |
| Tipos | `npm run typecheck` |
| Todo junto | `npm run check` |
| Build del front | `npm run build` (solo en `web/`) |
| Base con datos de demo | `npm run db:reset` (solo en `api/`) |

Las variables de entorno están documentadas en `api/.env.example`.

## Convenciones
- TypeScript estricto: no usar `any`.
- Nombres del dominio en español (`cooperativa`, `producto`, `pedido`, `estado`).
- Commits con Conventional Commits; una rama por historia y Pull Request a `main` con el CI en verde.
- API REST con rutas en plural. Errores con formato `{ "error": "mensaje" }` y el código HTTP correcto (400, 401, 403, 404, 409).
- SQL siempre parametrizado. Cada cooperativa y cada comprador acceden solo a lo suyo: lo ajeno responde 404.
- El contrato es `docs/openapi.yaml`: se cambia en el mismo PR que cambia el comportamiento.
- Cada regla de negocio nueva lleva tests con casos borde.

## No hacer
- No agregar dependencias nuevas sin avisar.
- No leer ni modificar archivos `.env`; no escribir secretos en el código ni en los commits.
- No usar `any` ni desactivar el modo estricto de TypeScript.
- No hacer `git push --force` ni reescribir el historial.
- No borrar ni desactivar tests para que pasen.
- No hacer cambios fuera del alcance de la tarea pedida.
