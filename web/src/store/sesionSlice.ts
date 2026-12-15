import { createAsyncThunk, createSlice, isRejectedWithValue } from "@reduxjs/toolkit";
import { aErrorAplicacion, pedir } from "../api/cliente";
import type { ErrorAplicacion, Sesion } from "../api/tipos";

const CLAVE = "feria-sesion";

export interface EstadoSesion {
  sesion: Sesion | null;
  cargando: boolean;
  error: string | null;
}

function leerGuardada(): Sesion | null {
  try {
    const texto = sessionStorage.getItem(CLAVE);
    return texto ? (JSON.parse(texto) as Sesion) : null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion: Sesion | null): void {
  try {
    if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
    else sessionStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento disponible: la sesión dura hasta que se recargue la página.
  }
}

export const iniciarSesion = createAsyncThunk<Sesion, { email: string; password: string }, { rejectValue: ErrorAplicacion }>(
  "sesion/iniciar",
  async (credenciales, { rejectWithValue }) => {
    try {
      return await pedir<Sesion>("/sesiones", { metodo: "POST", cuerpo: credenciales });
    } catch (error) {
      return rejectWithValue(aErrorAplicacion(error));
    }
  },
);

const sesionSlice = createSlice({
  name: "sesion",
  initialState: (): EstadoSesion => ({ sesion: leerGuardada(), cargando: false, error: null }),
  reducers: {
    cerrarSesion(estado) {
      estado.sesion = null;
      estado.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(iniciarSesion.pending, (estado) => {
        estado.cargando = true;
        estado.error = null;
      })
      .addCase(iniciarSesion.fulfilled, (estado, accion) => {
        estado.cargando = false;
        estado.sesion = accion.payload;
      })
      .addCase(iniciarSesion.rejected, (estado, accion) => {
        estado.cargando = false;
        estado.error = accion.payload?.mensaje ?? "No se pudo iniciar sesión";
      })
      // Si el servidor rechaza el token en cualquier pedido, se cierra la sesión.
      .addMatcher(
        (accion) =>
          isRejectedWithValue(accion) &&
          !accion.type.startsWith("sesion/") &&
          (accion.payload as ErrorAplicacion | undefined)?.estado === 401,
        (estado) => {
          estado.sesion = null;
          estado.error = "Tu sesión venció. Volvé a iniciar sesión.";
        },
      );
  },
});

export const { cerrarSesion } = sesionSlice.actions;
export default sesionSlice.reducer;
