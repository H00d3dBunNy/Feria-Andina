import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { inicioDe } from "../componentes/RutaProtegida";
import comunes from "../estilos/comunes.module.css";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { iniciarSesion } from "../store/sesionSlice";
import estilos from "./Login.module.css";

const MOSTRAR_CUENTAS_DEMO = import.meta.env.DEV || import.meta.env.VITE_MOSTRAR_CUENTAS_DEMO === "si";

export function Login() {
  const dispatch = useAppDispatch();
  const { sesion, cargando, error } = useAppSelector((estado) => estado.sesion);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (sesion) return <Navigate to={inicioDe(sesion.rol)} replace />;

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    void dispatch(iniciarSesion({ email, password }));
  };

  return (
    <main className={estilos.contenedor}>
      <h1 className={estilos.marca}>Feria Andina</h1>
      <form className={estilos.formulario} onSubmit={enviar} noValidate>
        <h2>Iniciar sesión</h2>
        {error && (
          <p role="alert" className={comunes.error}>
            {error}
          </p>
        )}
        <div className={comunes.campo}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className={comunes.campo}>
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className={comunes.boton} disabled={cargando || !email || !password}>
          {cargando ? "Entrando…" : "Entrar"}
        </button>
      </form>
      {MOSTRAR_CUENTAS_DEMO && (
        <aside className={estilos.demo}>
          <p>
            <strong>Cuentas de demostración</strong> (contraseña <code>demo1234</code>):
          </p>
          <p>Cooperativa: rosa@feria.test · lucia@feria.test</p>
          <p>Comprador: ana@feria.test · beto@feria.test</p>
        </aside>
      )}
    </main>
  );
}
