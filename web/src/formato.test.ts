import { describe, expect, it } from "vitest";
import { formatearMes, formatearPesos } from "./formato";

describe("formato", () => {
  it("da formato de pesos argentinos", () => {
    expect(formatearPesos(18500)).toMatch(/18\.500,00/);
    expect(formatearPesos(0)).toMatch(/0,00/);
  });

  it("escribe el mes en español", () => {
    expect(formatearMes("2026-12")).toMatch(/diciembre 2026/i);
    expect(formatearMes("2026-01")).toMatch(/enero 2026/i);
  });

  it("devuelve el texto tal cual si no tiene formato AAAA-MM, en vez de fallar", () => {
    expect(formatearMes("Poncho")).toBe("Poncho");
    expect(formatearMes("2026-13")).toBe("2026-13");
    expect(formatearMes("")).toBe("");
  });
});
