import { crearApp } from "./app";
import { leerConfig } from "./config";
import { crearPool, migrar } from "./db/conexion";

const config = leerConfig();
const pool = crearPool(config.urlBase);
await migrar(pool);

crearApp({ pool, config }).listen(config.puerto, () => {
  console.log(`API de Feria Andina escuchando en http://localhost:${config.puerto}`);
});
