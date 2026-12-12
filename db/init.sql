CREATE TABLE IF NOT EXISTS juegos (
    id           SERIAL PRIMARY KEY,
    nombre       TEXT NOT NULL CHECK (length(trim(nombre)) > 0),
    compania     TEXT NOT NULL CHECK (length(trim(compania)) > 0),
    descripcion  TEXT NOT NULL CHECK (length(trim(descripcion)) > 0),
    calificacion INTEGER CHECK (calificacion BETWEEN 1 AND 10),
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS imagenes (
    id       SERIAL PRIMARY KEY,
    juego_id INTEGER NOT NULL REFERENCES juegos(id) ON DELETE CASCADE,
    url      TEXT NOT NULL,
    orden    INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_imagenes_juego ON imagenes(juego_id);
