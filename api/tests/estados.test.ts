import { describe, expect, it } from "vitest";
import { estadoPrevio, puedeCambiar, siguienteEstado } from "../src/dominio/estados";

describe("estados del pedido", () => {
  it("avanza de a un paso: recibido → preparado → entregado", () => {
    expect(siguienteEstado("recibido")).toBe("preparado");
    expect(siguienteEstado("preparado")).toBe("entregado");
    expect(siguienteEstado("entregado")).toBeNull();
  });

  it.each([
    ["recibido", "preparado", true],
    ["preparado", "entregado", true],
    ["recibido", "entregado", false],
    ["preparado", "recibido", false],
    ["entregado", "preparado", false],
    ["entregado", "recibido", false],
    ["recibido", "recibido", false],
    ["entregado", "entregado", false],
  ] as const)("%s → %s permitido: %s", (desde, hasta, esperado) => {
    expect(puedeCambiar(desde, hasta)).toBe(esperado);
  });

  it("conoce el estado previo de cada uno", () => {
    expect(estadoPrevio("recibido")).toBeNull();
    expect(estadoPrevio("preparado")).toBe("recibido");
    expect(estadoPrevio("entregado")).toBe("preparado");
  });
});
