import { describe, expect, it } from "vitest";
import { siguienteEstado } from "./estados";

describe("siguienteEstado", () => {
  it("avanza de a un paso y termina en entregado", () => {
    expect(siguienteEstado("recibido")).toBe("preparado");
    expect(siguienteEstado("preparado")).toBe("entregado");
    expect(siguienteEstado("entregado")).toBeNull();
  });
});
