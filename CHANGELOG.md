# Changelog

Todos los cambios importantes de este proyecto se documentan acá.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [0.1.0] - 2026-12-15

Primera versión del MVP. Se usa `0.1.0` y no `1.0.0` porque la API todavía puede cambiar y faltan cosas fuera de alcance (ver «Fuera del MVP» en el README).

### Agregado
- API con Express y PostgreSQL: login con JWT y dos roles, ABM de productos con stock, catálogo paginado, pedidos con control de stock transaccional, cambio de estado (recibido → preparado → entregado) y panel de ventas por producto y por mes.
- Front con React, TypeScript y Redux Toolkit para compradores y cooperativas, pensado para celular.
- Contrato `docs/openapi.yaml` y datos de demostración (`npm run db:reset`).
- Función `calcularTotal` del carrito, usada por el front.
- Pipeline de CI con GitHub Actions (lint, tipos, tests y build).
- Instrucciones para agentes de IA (`AGENTS.md`, `.github/copilot-instructions.md`), skills en `.agents/skills/` y el comando `/describir-pr`.

### Corregido
- La API usaba el puerto 0 cuando `PORT` estaba vacío; ahora usa 3000.
- La pantalla de ventas fallaba con una clave de mes inválida y la tabla se salía del ancho del celular.

### Seguridad
- Consultas SQL parametrizadas, tokens firmados con HS256 y verificados contra `alg: none`, y errores internos sin detalles para el cliente.

[Sin publicar]: https://github.com/H00d3dBunNy/Feria-Andina/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/H00d3dBunNy/Feria-Andina/releases/tag/v0.1.0
