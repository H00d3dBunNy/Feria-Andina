CREATE TABLE IF NOT EXISTS cooperativas (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('cooperativa', 'comprador')),
  cooperativa_id INTEGER REFERENCES cooperativas (id),
  CHECK ((rol = 'cooperativa') = (cooperativa_id IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas (id),
  nombre TEXT NOT NULL,
  precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS productos_por_cooperativa ON productos (cooperativa_id, id);

CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas (id),
  comprador_id INTEGER NOT NULL REFERENCES usuarios (id),
  estado TEXT NOT NULL DEFAULT 'recibido' CHECK (estado IN ('recibido', 'preparado', 'entregado')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pedidos_por_cooperativa ON pedidos (cooperativa_id, id);
CREATE INDEX IF NOT EXISTS pedidos_por_comprador ON pedidos (comprador_id, id);

CREATE TABLE IF NOT EXISTS pedido_items (
  pedido_id INTEGER NOT NULL REFERENCES pedidos (id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos (id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
  PRIMARY KEY (pedido_id, producto_id)
);
