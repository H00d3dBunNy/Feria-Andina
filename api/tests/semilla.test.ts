import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { cargarDatosDePrueba } from "../src/db/semilla";
import { cerrarPool, obtenerPool, vaciarBase } from "./ayudas";

beforeEach(vaciarBase);
afterAll(cerrarPool);

describe("datos de prueba para la demo", () => {
  it("cargan cooperativas, cuentas, productos y pedidos en los tres estados", async () => {
    const pool = obtenerPool();
    await cargarDatosDePrueba(pool);

    const cuenta = async (tabla: string) =>
      (await pool.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${tabla}`)).rows[0]?.n;
    expect(await cuenta("cooperativas")).toBe(2);
    expect(await cuenta("usuarios")).toBe(4);
    expect(await cuenta("pedidos")).toBe(9);

    const { rows: estados } = await pool.query<{ estado: string }>("SELECT DISTINCT estado FROM pedidos ORDER BY estado");
    expect(estados.map((e) => e.estado)).toEqual(["entregado", "preparado", "recibido"]);

    const { rows: negativos } = await pool.query("SELECT 1 FROM productos WHERE stock < 0");
    expect(negativos).toHaveLength(0);
  });
});
