import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Producto } from "../api/tipos";
import { TarjetaProducto } from "./TarjetaProducto";

const poncho: Producto = { id: 1, cooperativaId: 1, nombre: "Poncho de llama", precio: 18500, stock: 4 };

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock", () => {
    render(<TarjetaProducto producto={poncho} onAgregar={() => undefined} />);
    expect(screen.getByRole("heading", { name: "Poncho de llama" })).toBeInTheDocument();
    expect(screen.getByText(/18\.500,00/)).toBeInTheDocument();
    expect(screen.getByText(/Stock: 4/)).toBeInTheDocument();
  });

  it("muestra «Sin stock» y no deja agregar cuando el stock es 0", () => {
    render(<TarjetaProducto producto={{ ...poncho, stock: 0 }} onAgregar={() => undefined} />);
    expect(screen.getByText("Sin stock")).toBeInTheDocument();
    expect(screen.queryByText(/Stock:/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Agregar al carrito" })).toBeDisabled();
  });

  it("llama a onAgregar con el producto", async () => {
    const onAgregar = vi.fn();
    render(<TarjetaProducto producto={poncho} onAgregar={onAgregar} />);
    await userEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    expect(onAgregar).toHaveBeenCalledWith(poncho);
  });

  it("bloquea el botón cuando el carrito ya tiene todo el stock", () => {
    render(<TarjetaProducto producto={poncho} enCarrito={4} onAgregar={() => undefined} />);
    expect(screen.getByRole("button", { name: "Máximo en el carrito" })).toBeDisabled();
    expect(screen.getByText(/en tu carrito: 4/)).toBeInTheDocument();
  });

  it("no muestra botón si no recibe onAgregar (vista de la cooperativa)", () => {
    render(<TarjetaProducto producto={poncho} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
