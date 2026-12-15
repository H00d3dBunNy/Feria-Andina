import { describe, expect, it } from "vitest";
import { calcularTotal } from "./carrito/calcularTotal";

// DEMOSTRACIÓN: este test falla a propósito para mostrar que el CI bloquea el merge.
describe("demo del CI", () => {
  it("falla a propósito: 2 x 100 no son 300", () => {
    expect(calcularTotal([{ precio: 100, cantidad: 2 }])).toBe(300);
  });
});
