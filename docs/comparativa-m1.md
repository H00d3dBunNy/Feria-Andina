# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: Claude Code (modelo Claude Opus 5.5), rama [`claude-code`](https://github.com/H00d3dBunNy/Feria-Andina/tree/claude-code).
- Herramienta B: Codex (modelo gpt-6.1-terra), rama [`codex`](https://github.com/H00d3dBunNy/Feria-Andina/tree/codex).

Las dos recibieron el mismo prompt:

```
Creá la función calcularTotal(items) en web/src/carrito/calcularTotal.ts.
Cada item tiene { precio: number; cantidad: number; descuento?: number }, donde descuento va de 0 a 1.
Devolvé el total redondeado a 2 decimales.
Si alguna cantidad es negativa, lanzá un Error con el mensaje "Cantidad inválida".
Agregá tests con Vitest para: carrito vacío, un producto con descuento y cantidad negativa.
```

### Condiciones de la prueba
- Codex corrió en una copia que solo tenía la rama `main` con los archivos del Paso 1, sin la solución de Claude Code. (Hubo un intento anterior sobre el mismo repositorio, descartado porque veía esa solución.)
- Las condiciones no fueron idénticas: Codex partió con `AGENTS.md` y `web/.nvmrc` indicando Node 22. Claude Code partió con una versión de `AGENTS.md` que decía Node 20 y tuvo que descubrir cuál funcionaba.
- Los commits de las ramas se reordenaron después para que fueran chicos y claros, así que sus fechas no sirven para medir tiempos. Los tiempos salen del registro de cada sesión.

## Comparación
| Criterio | Herramienta A (Claude Code) | Herramienta B (Codex) |
|---|---|---|
| Tiempo hasta una versión aceptable | Unos 2 minutos, con la configuración de Vitest y TypeScript y la búsqueda de la versión de Node. | Unos 15 segundos para la función y los tests, pero sin poder correr Vitest: faltaba la configuración, que se agregó después. |
| Correcciones necesarias | Ninguna en la función. En el entorno: Vitest falló con Node 14, la instalación falló con Node 20 y funcionó con Node 22. | Ninguna en la función. Hubo que sumar `package.json`, `tsconfig.json` y Vitest (commit tomado de la rama de Claude Code). |
| Tests (¿pasan? ¿cubren casos borde?) | 3 de 3 pasan. Cubren carrito vacío, descuento con redondeo y cantidad negativa. | 3 de 3 pasan una vez agregada la configuración. Cubren los mismos tres casos. En su sesión los verificó solo con `node` y `assert`. |
| Fidelidad a AGENTS.md | TypeScript estricto sin `any`, nombres en español. Instaló `vitest` y `typescript` y avisó después de instalarlos. | TypeScript estricto sin `any`, nombres en español. No agregó dependencias, lo informó y excluyó los `.env` de su búsqueda. |

## Evidencia

### Código de cada herramienta
Claude Code:

```ts
const total = items.reduce((acumulado, item) => {
  if (item.cantidad < 0) {
    throw new Error("Cantidad inválida");
  }
  const descuento = item.descuento ?? 0;
  return acumulado + item.precio * item.cantidad * (1 - descuento);
}, 0);

return Math.round((total + Number.EPSILON) * 100) / 100;
```

Codex:

```ts
const total = items.reduce((acumulado, item) => {
  if (item.cantidad < 0) {
    throw new Error("Cantidad inválida");
  }

  return acumulado + item.precio * item.cantidad * (1 - (item.descuento ?? 0));
}, 0);

return Math.round((total + Number.EPSILON) * 100) / 100;
```

La lógica es la misma. Claude Code además documentó con un comentario el rango de `descuento`. En el test de descuento, Claude Code usó `19.99 × 3` con 15 % (resultado `50.97`) y Codex `10.55 × 3` con 15 % (resultado `26.9`).

### Resultado de `npm test` (Node 22)
```
claude-code
 ✓ calcularTotal > devuelve 0 para un carrito vacío
 ✓ calcularTotal > aplica el descuento y redondea a 2 decimales
 ✓ calcularTotal > lanza un error si alguna cantidad es negativa
 Tests  3 passed (3)

codex
 ✓ calcularTotal > devuelve cero para un carrito vacío
 ✓ calcularTotal > aplica el descuento y redondea el total a dos decimales
 ✓ calcularTotal > rechaza una cantidad negativa
 Tests  3 passed (3)
```
`npm run typecheck` no dio errores en ninguna de las dos.

## Qué acepté, qué corregí y por qué
- Acepté la lógica de las dos versiones: pasan los tests y dan los mismos resultados en los casos borde probados.
- Corregí el entorno: se fijó Node 22 en `web/.nvmrc` y `AGENTS.md`, porque con la versión por defecto (14) Vitest no corría.
- En la rama de Codex agregué la configuración de TypeScript y Vitest, porque el prompt pedía tests con Vitest y sin ella no se podían ejecutar.
- Descarté el primer intento con Codex porque veía la solución de Claude Code.
- Integré en `main` la versión de Claude Code, que documenta el rango de `descuento`.

## Un caso borde que el prompt no contemplaba
Un descuento fuera del rango 0 a 1. El prompt dice que va de 0 a 1, pero no qué hacer si no se cumple, y ninguna versión lo valida.

Resultados probados, iguales en las dos ramas (precio 100 y cantidad 1 salvo lo indicado):

| Entrada | Resultado |
|---|---|
| `descuento: 1.5` | `-50` (total negativo) |
| `descuento: -0.5` | `150` (recargo) |
| `precio: -100` | `-100` |
| `cantidad: NaN` | `NaN` |
| `cantidad: 1.5` | `150` |

Mejora propuesta (todavía no implementada): lanzar un error si `descuento` está fuera de 0 a 1, o si `precio` o `cantidad` no son números finitos y no negativos, con un test por cada caso.

## Para qué tarea usaría cada herramienta
- **Claude Code:** tareas que incluyen preparar el entorno o configurar el proyecto, porque en esta prueba resolvió la configuración y el problema de versiones.
- **Codex:** cambios acotados y rápidos sobre un proyecto ya configurado, cuidando de no agregar dependencias.

Es una conclusión sobre una sola tarea chica.
