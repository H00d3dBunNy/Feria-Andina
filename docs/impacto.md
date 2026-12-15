# Impacto de la IA en Feria Andina

> **Nota de método.** Los tiempos son **aproximados**: las columnas «Con IA» y «Sin IA» son estimaciones del equipo (no hay cronómetro) y se pueden ajustar. Lo que sí es medible (tests, cobertura, líneas) viene del repositorio. Los timestamps de los commits no se usaron porque el historial se reconstruyó en lotes.

## Tareas medidas (8)

| # | Tarea | Sin IA (est.) | Con IA (aprox.) | Ahorro | Calidad del resultado |
|---|---|---|---|---|---|
| 1 | Diseño de la API: modelo de datos, endpoints y OpenAPI | 3 h | 50 min | ~72 % | Bueno; hubo que corregir estados y precios a mano |
| 2 | Login con JWT y roles (RF1) con tests | 2 h | 25 min | ~79 % | Bueno; se agregó comparación contra hash falso por revisión |
| 3 | ABM de productos y catálogo paginado (RF2) | 2 h | 25 min | ~79 % | Bueno |
| 4 | Pedidos con control de stock transaccional (RF3) | 4 h | 1 h 10 min | ~71 % | Requirió revisión crítica: el test de concurrencia no detectaba la falta de `FOR UPDATE` |
| 5 | Cambio de estado y ventas (RF4, RF5) | 3 h | 40 min | ~78 % | Bueno |
| 6 | Front completo: React, Redux y 6 pantallas | 10 h | 2 h 30 min | ~75 % | Medio: falló `formatearMes` con claves inválidas y la tabla se salía del celular |
| 7 | Tests del front (60) | 4 h | 45 min | ~81 % | Bueno; 3 mutaciones manuales los pusieron en rojo |
| 8 | README, OpenAPI, CHANGELOG y plantillas | 3 h | 30 min | ~83 % | Bueno; el README se verificó en carpeta limpia |
| | **Total** | **31 h** | **~7 h 35 min** | **~76 %** | |

## Datos medibles del repositorio
- API: **100 tests**, cobertura de sentencias superior al 96 %.
- Front: **60 tests**, cobertura de sentencias ~87 %.
- Pruebas de mutación manuales: 9 cambios deliberados al código (sin bloqueo de filas, sin control de stock, sin filtro de cooperativa, salto de estado, carrito sin tope, etc.). Los tests se pusieron en rojo en todos; el primero (`FOR UPDATE`) no al principio, y se agregó un test determinista.
- Dos bugs reales encontrados por los tests: `PORT=""` daba puerto 0 y `formatearMes` fallaba con una clave inválida.

## Dónde la IA ayudó más y dónde no
- **Más:** código repetitivo (rutas, esquemas, tests de casos feliz y de error), documentación y plantillas.
- **Menos:** decisiones de dominio (de quién es cada dato, cuándo se descuenta el stock) y casos de concurrencia: ahí hizo falta criterio humano y pruebas de mutación.
- **Riesgo visto:** la IA propuso tests que pasaban aunque faltara la protección que debían verificar. Por eso se rompió el código a propósito y se comprobó que los tests fallaran.

## Conclusión
La IA acortó el trabajo mecánico en ~75 %, pero el tiempo de revisión es parte del costo: sin revisar y sin pruebas de mutación el sistema habría tenido fallas silenciosas.
