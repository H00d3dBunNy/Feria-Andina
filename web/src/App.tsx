import { Navigate, Route, Routes } from "react-router-dom";
import { Barra } from "./componentes/Barra";
import { RutaProtegida, inicioDe } from "./componentes/RutaProtegida";
import { Carrito } from "./paginas/Carrito";
import { Catalogo } from "./paginas/Catalogo";
import { Login } from "./paginas/Login";
import { Pedidos } from "./paginas/Pedidos";
import { Productos } from "./paginas/Productos";
import { Ventas } from "./paginas/Ventas";
import { useAppSelector } from "./store/hooks";

function Inicio() {
  const sesion = useAppSelector((estado) => estado.sesion.sesion);
  return <Navigate to={sesion ? inicioDe(sesion.rol) : "/login"} replace />;
}

export function App() {
  return (
    <>
      <Barra />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/catalogo" element={<RutaProtegida rol="comprador"><Catalogo /></RutaProtegida>} />
        <Route path="/carrito" element={<RutaProtegida rol="comprador"><Carrito /></RutaProtegida>} />
        <Route path="/pedidos" element={<RutaProtegida><Pedidos /></RutaProtegida>} />
        <Route path="/productos" element={<RutaProtegida rol="cooperativa"><Productos /></RutaProtegida>} />
        <Route path="/ventas" element={<RutaProtegida rol="cooperativa"><Ventas /></RutaProtegida>} />
        <Route path="*" element={<Inicio />} />
      </Routes>
    </>
  );
}
