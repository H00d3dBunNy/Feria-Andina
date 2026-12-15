# Bitácora de decisiones con IA

Cada entrada dice qué propuso la IA, qué decidió el equipo y cómo se verificó.
Semáforo: 🟢 aceptado tal cual · 🟡 aceptado con cambios · 🔴 rechazado.

| # | Decisión | Propuesta de la IA | Resultado | Cómo se verificó |
|---|---|---|---|---|
| 1 | Descontar stock al crear el pedido | Transacción con `SELECT … FOR UPDATE` ordenado por id | 🟢 | Test de concurrencia y test determinista que falla sin el bloqueo |
| 2 | Test de concurrencia | Test con pedidos simultáneos | 🟡 | Quitando `FOR UPDATE` seguía pasando; se agregó un test que mantiene la fila bloqueada |
| 3 | Copiar el precio en cada item | `precio_unitario` en `pedido_items` | 🟢 | Test: cambiar el precio no altera pedidos viejos |
| 4 | Estados recibido → preparado → entregado | `UPDATE … AND estado = previo` | 🟢 | Test de dos cambios a la vez y salto de estado → 409 |
| 5 | Lo ajeno responde 404, no 403 | 403 | 🟡 | Se cambió a 404 para no revelar que el recurso existe; tests de aislamiento |
| 6 | Cooperativa e id del usuario desde el token | Ya venía del token | 🟢 | Test: el cuerpo con otro `cooperativaId` se ignora |
| 7 | Login: tiempo igual si el email no existe | Comparar contra un hash falso | 🟢 | Revisión de código; test de credenciales inválidas |
| 8 | Bug del puerto 0 | — | 🟢 | Un test existente falló: `Number("")` es 0; se corrigió con `\|\| 3000` |
| 9 | TypeScript 7 en el front | `typescript@7.0.2` | 🔴 | `npm install` falló (ERESOLVE con typescript-eslint); se bajó a 6.0.3 |
| 10 | Tabla de ventas en el celular | Tabla simple | 🟡 | Prueba en navegador a 360 px: se salía 16 px; se agregó contenedor con scroll y menos relleno |
| 11 | `formatearMes` | Asumía clave `AAAA-MM` | 🟡 | Un test dio `RangeError`; ahora devuelve el texto si el formato es inválido |
| 12 | Comparar Codex y Claude Code (M1) | Repetir en clon limpio | 🟡 | La primera corrida de Codex no era independiente (veía la solución); se rehízo. Ver `docs/comparativa-m1.md` |
| 13 | Historial de Git | Reconstruir `main` en commits chicos | 🟡 | Aprobado por la persona; el force push lo hizo ella a mano |
| 14 | README | Pasos de instalación | 🟡 | Ejecutados literalmente en un clon limpio con `postgres:16`: `nvm install` en la raíz fallaba (el `.nvmrc` está en `web/`); se cambió a `nvm install 22` |

## Errores típicos de la IA que vimos
1. Tests que pasan aunque falte la protección (decisión 2).
2. Versiones demasiado nuevas de dependencias (decisión 9).
3. Datos asumidos sin validar (decisión 11).
4. Afirmar que algo se ejecutó o no sin comprobarlo (se verificó con `git reflog`).

## Lo que decidió una persona
- Alcance del MVP y rol individual del proyecto.
- Aprobar el diseño de la API antes de programar.
- Autorizar la reescritura del historial y hacer el `push --force`.
