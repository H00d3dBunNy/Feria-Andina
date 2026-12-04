# Instrucciones para GitHub Copilot — Feria Andina

Seguí las reglas de [`AGENTS.md`](../AGENTS.md) en la raíz del repo; este archivo las resume.

- Monorepo: `web/` (React + TypeScript + Redux Toolkit) y `api/` (Node + Express + PostgreSQL).
- TypeScript estricto: nunca uses `any`; preferí tipos explícitos o `unknown`.
- Nombres del dominio en español (`Feriante`, `Puesto`, `Producto`).
- Estado global con Redux Toolkit (`createSlice`, `createAsyncThunk`).
- En la API: rutas REST en plural, consultas SQL parametrizadas, errores como `{ "error": "mensaje" }`.
- Commits en formato Conventional Commits.
- No agregues dependencias nuevas sin avisar.
- No leas ni modifiques archivos `.env`.

## Comandos (dentro de `web/` o `api/`)
- `nvm use` (Node.js 22), `npm install`
- Tests: `npm test`
- Chequeo de tipos: `npm run typecheck`
- Desarrollo, lint y build: todavía no definidos.
