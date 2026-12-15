# Feria Andina

MVP para cooperativas de la quebrada: publican su catálogo, controlan el stock, reciben pedidos y ven qué se vende. Los compradores eligen una cooperativa, arman un pedido y lo confirman. Se usa bien desde el celular.

| Rol | Qué puede hacer |
|---|---|
| **Cooperativa** | Crear, editar y dar de baja productos con stock · ver sus pedidos y pasarlos de *recibido* a *preparado* y *entregado* · ver ventas por producto y por mes |
| **Comprador** | Ver el catálogo de una cooperativa · armar y confirmar un pedido (sin pasar el stock) · seguir el estado de sus pedidos |

Cada cooperativa y cada comprador ven y modifican solo lo suyo.

## Stack
- **web/**: React, TypeScript, Redux Toolkit, React Router, Vite, CSS Modules.
- **api/**: Node, Express, PostgreSQL (`pg`), validación con Zod, login con JWT.
- **Calidad:** Vitest, Testing Library, Supertest, ESLint y GitHub Actions.

## Requisitos
- [nvm](https://github.com/nvm-sh/nvm) con Node.js 22 (el repo trae `web/.nvmrc`; las instrucciones de abajo usan `nvm use 22`).
- [Docker](https://docs.docker.com/get-docker/) para PostgreSQL (o un PostgreSQL 16 propio).

## Puesta en marcha

```bash
git clone https://github.com/H00d3dBunNy/Feria-Andina.git
cd Feria-Andina
nvm install 22 && nvm use 22    # Node 22 (el mismo que usa web/.nvmrc)

# 1. Bases de datos (una para desarrollo y otra para los tests)
docker run -d --name feria-pg -e POSTGRES_USER=feria -e POSTGRES_PASSWORD=feria \
  -e POSTGRES_DB=feria -p 5433:5432 postgres:16
sleep 5
docker exec feria-pg psql -U feria -d feria -c "CREATE DATABASE feria_test;"

# 2. API (terminal 1)
cd api
npm ci
export DATABASE_URL=postgres://feria:feria@localhost:5433/feria
export JWT_SECRET="$(openssl rand -hex 24)"      # cualquier valor largo y aleatorio
npm run db:reset                                  # crea las tablas y carga datos de demo
npm run dev                                       # http://localhost:3000

# 3. Front (terminal 2)
cd web
npm ci
npm run dev                                       # http://localhost:5173
```

El front redirige `/api` a `localhost:3000` (ver `web/vite.config.ts`), así que no hace falta configurar CORS.

### Cuentas de demostración
Contraseña de todas: `demo1234` (solo son datos de prueba de `npm run db:reset`).

| Email | Rol |
|---|---|
| `rosa@feria.test` | Cooperativa «Manos de la Quebrada» |
| `lucia@feria.test` | Cooperativa «Tejedoras del Valle» |
| `ana@feria.test`, `beto@feria.test` | Compradores |

## Tests y calidad
```bash
# API: necesita una base de PRUEBA (los tests la vacían)
cd api
export DATABASE_URL=postgres://feria:feria@localhost:5433/feria_test
npm run check            # lint + tipos + tests
npm run test:cobertura   # informe de cobertura

# Front
cd web
npm run check
npm run build
```
El pipeline (`.github/workflows/ci.yml`) corre lint, tipos, tests y build en cada Pull Request hacia `main`.

## API
Contrato completo en [`docs/openapi.yaml`](docs/openapi.yaml) y diseño en [`docs/api-pedidos.md`](docs/api-pedidos.md).

| Método y ruta | Quién | Códigos de error |
|---|---|---|
| `POST /api/sesiones` | todos | 400, 401 |
| `GET /api/cooperativas` | autenticado | 401 |
| `GET /api/productos?cooperativaId=&pagina=` | autenticado | 400, 401 |
| `POST /api/productos` · `PUT` · `DELETE /api/productos/:id` | cooperativa | 400, 401, 403, 404 |
| `POST /api/pedidos` | comprador | 400, 401, 403, 404, **409** (sin stock) |
| `GET /api/pedidos` · `GET /api/pedidos/:id` | cada rol ve lo suyo | 401, 404 |
| `PATCH /api/pedidos/:id/estado` | cooperativa | 400, 401, 403, 404, **409** (salto de estado) |
| `GET /api/ventas?agrupar=producto\|mes` | cooperativa | 400, 401, 403 |

## Estructura
```
api/src/   rutas/ servicios/ repositorios/ validaciones/ middlewares/ dominio/ db/
web/src/   paginas/ componentes/ store/ api/ carrito/ pedidos/
docs/      openapi.yaml · api-pedidos.md · plan.md · bitacora.md · impacto.md · cheatsheet.md · demo.md
.agents/   skills de IA del equipo
```

## Decisiones de diseño
- El precio se copia en cada item del pedido: un cambio posterior no altera pedidos viejos.
- Cada pedido es de una sola cooperativa y el stock se descuenta al crearlo, en una transacción que bloquea las filas (dos pedidos simultáneos no venden el mismo stock).
- Los estados avanzan de a un paso. El `UPDATE` exige el estado previo, así dos cambios a la vez no se saltean uno.
- Las ventas suman todos los pedidos de la cooperativa (no hay cancelación).
- Lo que pertenece a otra cooperativa o comprador responde 404, no 403, para no revelar que existe.

## Fuera del MVP (próximos pasos)
Pagos en línea, envíos con seguimiento, notificaciones, app nativa, registro de usuarios, cancelación de pedidos, límite de intentos de login y paginación de pedidos y ventas.

## Documentación del proyecto
[Plan](docs/plan.md) · [Bitácora](docs/bitacora.md) · [Impacto de la IA](docs/impacto.md) · [Cheatsheet](docs/cheatsheet.md) · [Guion de la demo](docs/demo.md) · [Changelog](CHANGELOG.md)
