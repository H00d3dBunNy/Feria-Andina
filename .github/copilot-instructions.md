# Instrucciones para GitHub Copilot — Feria Andina

Seguí las reglas de [`AGENTS.md`](../AGENTS.md) en la raíz del repo; este archivo las resume.

## Stack
- `web/`: React + TypeScript + Redux Toolkit + Vite.
- `api/`: Node + Express + PostgreSQL. Node.js 22 (`nvm use`).

## Comandos (dentro de `web/` o `api/`)
- `npm ci`, `npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run check`.
- Solo `web/`: `npm run build`. Solo `api/`: `npm run db:reset` (datos de demo).
- Los tests de `api/` necesitan `DATABASE_URL` de una base de prueba.

## Convenciones
- TypeScript estricto: nunca uses `any`.
- Nombres del dominio en español (`cooperativa`, `producto`, `pedido`).
- Estado global con Redux Toolkit (`createSlice`, `createAsyncThunk`).
- API: rutas REST en plural, SQL parametrizado, errores como `{ "error": "mensaje" }`; lo que es de otra cooperativa o comprador responde 404.
- Cambios en la API actualizan `docs/openapi.yaml`.
- Commits en formato Conventional Commits.

## No hacer
- No agregues dependencias nuevas sin avisar.
- No leas ni modifiques archivos `.env`.
- No borres ni desactives tests para que pasen.
