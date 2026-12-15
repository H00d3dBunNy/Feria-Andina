# Plan de trabajo · Feria Andina

## Equipo y roles
| Persona | Rol(es) | Herramienta de IA principal |
|---|---|---|
| Alex (trabajo individual, a confirmar con el mentor) | Tech lead, Front, Back, QA, DevOps y Bitácora | Claude Code (Claude Opus 5.5 y Sonnet 5.5); Codex como segunda opinión |

Con un solo integrante, cada rol tiene el mismo dueño. La separación se respeta con ramas y Pull Requests: quien escribe el código no aprueba su propio PR sin una revisión aparte (ver Acuerdos).

## Backlog priorizado
| # | Historia | Estimación | Responsable | Sprint |
|---|---|---|---|---|
| 1 | Como cooperativa o comprador, quiero iniciar sesión, para usar solo lo que corresponde a mi rol (RF1) | M | Alex | 1 |
| 2 | Como cooperativa, quiero crear, editar y dar de baja mis productos con stock, para mantener mi catálogo (RF2) | M | Alex | 1 |
| 3 | Como comprador, quiero ver el catálogo de una cooperativa, para elegir qué pedir (RF2) | S | Alex | 1 |
| 4 | Como comprador, quiero armar un pedido y confirmarlo sin superar el stock, para no perder pedidos (RF3) | L | Alex | 1 |
| 5 | Como cooperativa, quiero cambiar el estado de un pedido (recibido → preparado → entregado), para que el comprador sepa en qué etapa está (RF4) | M | Alex | 1 |
| 6 | Como cooperativa, quiero ver ventas por producto y por mes, para saber qué se vende (RF5) | M | Alex | 1 |
| 7 | Como usuario de celular, quiero que las pantallas se adapten a mi teléfono, para trabajar desde la feria | M | Alex | 2 |
| 8 | Como equipo, queremos un pipeline que corra lint y tests en cada PR, para no romper `main` | S | Alex | 2 |
| 9 | Como persona nueva en el proyecto, quiero un README que funcione en una carpeta limpia | S | Alex | 2 |

Tablero: https://github.com/users/H00d3dBunNy/projects/1

Las historias 1 a 9 son los issues [#3](https://github.com/H00d3dBunNy/Feria-Andina/issues/3) a [#11](https://github.com/H00d3dBunNy/Feria-Andina/issues/11) (la historia N es el issue N+2). Todas están cerradas.

## Criterios de aceptación
1. Con credenciales válidas devuelve un token y el rol; con inválidas, 401. Un comprador no puede crear productos (403).
2. Crear con datos inválidos devuelve 400; editar o borrar un producto de otra cooperativa devuelve 404.
3. El catálogo trae 20 productos por página, solo activos, y exige `cooperativaId`.
4. Un pedido con más cantidad que el stock devuelve 409 y no cambia el stock; uno válido descuenta el stock.
5. Solo se permite recibido → preparado → entregado; un pedido de otra cooperativa devuelve 404.
6. Las ventas se agrupan por producto o por mes y solo incluyen lo propio.
7. Las pantallas funcionan con un ancho de 360 px sin scroll horizontal.
8. Un test roto deja el pipeline en rojo.
9. Los comandos del README funcionan en una copia limpia del repo.

## Sprints
- Sprint 1 (2026-12-15, mañana): diseño, backend y sus tests.
- Sprint 2 (2026-12-15, tarde): front, CI, documentación y preparación de la demo.

## Acuerdos del equipo
- Ramas: `feature/<nombre>`; un PR por historia.
- Todo PR tiene una revisión aparte antes de mergear (segunda lectura con la IA, con un veredicto por comentario).
- Nadie mergea con el pipeline en rojo.
- Reunión de seguimiento: al cierre de cada sprint se revisa el tablero y `docs/bitacora.md`.
- Commits con Conventional Commits.

## Riesgos y cómo los manejamos
| Riesgo | Qué hacemos si pasa |
|---|---|
| Quedar fuera de plazo | Se recorta alcance: primero que funcione publicar → pedir → cambiar estado → ver ventas |
| La IA genera código con errores de seguridad | Cada endpoint se revisa contra el OWASP Top 10 y tiene test de acceso |
| Inconsistencias entre front y API | El contrato es `docs/openapi.yaml`; se cambia solo con un PR |
| Trabajar solo: nadie revisa | Segunda revisión con la IA y veredicto escrito en la bitácora |
