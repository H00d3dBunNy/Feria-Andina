# Feria Andina · instrucciones para agentes de IA

## Stack
- Front: React + TypeScript + Redux Toolkit (`/web`)
- Back: Node + Express + PostgreSQL (`/api`)
- Node.js 22 (ver `web/.nvmrc`; usar `nvm use`), npm.

## Estructura
```
/
├── web/      # Frontend: React + TypeScript + Redux Toolkit
├── api/      # Backend: Node + Express + PostgreSQL
├── AGENTS.md
└── .github/copilot-instructions.md
```

## Comandos
Se ejecutan dentro de `web/` o `api/`, cuando la carpeta tenga su `package.json`.

| Acción | Comando |
|---|---|
| Usar la versión de Node | `nvm use` |
| Instalar dependencias | `npm install` |
| Tests | `npm test` |
| Chequeo de tipos | `npm run typecheck` |

Los comandos de desarrollo, lint y build todavía no están definidos; se agregan acá cuando existan.

## Convenciones
- TypeScript estricto (`"strict": true`): no usar `any`; usar tipos explícitos o `unknown`.
- Nombres del dominio en español (`Feriante`, `Puesto`, `Producto`, `Pedido`).
- Componentes React en PascalCase, un componente por archivo, componentes funcionales con hooks.
- Estado global con Redux Toolkit (`createSlice`, `createAsyncThunk`); nada de Redux "a mano".
- API REST: rutas en plural (`/api/productos`), errores con formato `{ "error": "mensaje" }` y el status HTTP correcto.
- PostgreSQL: consultas parametrizadas siempre (nunca concatenar strings en SQL).
- Configuración y secretos por variables de entorno, documentadas en `.env.example`.
- Commits con Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Una rama por tarea y Pull Request a `main`.

## No hacer
- No agregar dependencias nuevas sin avisar.
- No leer ni modificar archivos `.env`.
- No usar `any` ni desactivar el modo estricto de TypeScript.
- No hacer `git push --force` ni reescribir el historial.
- No borrar ni desactivar tests para que pasen.
- No hacer cambios fuera del alcance de la tarea pedida.
