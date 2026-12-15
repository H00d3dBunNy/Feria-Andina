import { leerConfig } from "../config";
import { crearPool, migrar } from "./conexion";
import { cargarDatosDePrueba, PASSWORD_DEMO } from "./semilla";

const config = leerConfig();
const pool = crearPool(config.urlBase);

await pool.query("DROP TABLE IF EXISTS pedido_items, pedidos, productos, usuarios, cooperativas CASCADE");
await migrar(pool);
await cargarDatosDePrueba(pool);
await pool.end();

console.log("Base reiniciada con datos de prueba.");
console.log(`Cuentas (contraseña ${PASSWORD_DEMO}): rosa@feria.test, lucia@feria.test (cooperativas), ana@feria.test, beto@feria.test (compradores).`);
