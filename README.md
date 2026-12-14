# Catálogo de juegos

FastAPI (backend) + Nuxt (frontend) + PostgreSQL (docker compose).

## Requisitos

- Docker y Docker Compose (probado con Docker 29.1)
- Python 3.12 o superior (probado con 3.14)
- Node.js 20 o superior (probado con 26)

## Levantar desde cero

Cada paso en su propia terminal, desde la raíz del proyecto.

1. Variables de entorno (solo la primera vez):

   ```bash
   cp .env.example .env
   ```

   Cambia `POSTGRES_PASSWORD` y pon la misma clave dentro de `DATABASE_URL`.

2. Base de datos:

   ```bash
   docker compose up -d
   ```

   La primera vez crea las tablas con `db/init.sql`.

3. Backend (http://localhost:8000, pruebas de la API en http://localhost:8000/docs):

   ```bash
   cd backend
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   .venv/bin/uvicorn app.main:app --reload --port 8000
   ```

   El `venv` y el `pip install` solo hacen falta la primera vez.

4. Frontend (http://localhost:3000):

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   El `npm install` solo hace falta la primera vez.

## Estructura

```
docker-compose.yml   PostgreSQL; usuario y clave salen del .env
db/init.sql          tablas juegos e imagenes
backend/app/main.py  API FastAPI (SQL escrito a mano con psycopg)
backend/uploads/     imágenes subidas (no se suben al repo)
frontend/            Nuxt
  nuxt.config.ts     proxy /api y /uploads hacia el backend
  app/app.vue        barra de pestañas + página actual
  app/pages/         index (catálogo), juegos/nuevo, juegos/[id], juegos/[id]/editar
  app/components/FormularioJuego.vue  formulario de crear y editar
  app/composables/useJuegos.js        lista de pestañas compartida
```

## Dónde se guarda todo

- Juegos y URLs de imágenes: PostgreSQL, en el volumen `pgdata`. Sobrevive a `docker compose down` y `up`; solo se borra con `down -v`.
- Imágenes subidas: `backend/uploads/`. Se sirven en `/uploads/...` y se borran del disco cuando ningún juego las usa.

## API

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/juegos?compania=X` | lista ordenada por nombre, filtro con `WHERE` |
| GET | `/api/juegos/{id}` | 200 / 404 |
| POST | `/api/juegos` | 201 / 422 |
| PUT | `/api/juegos/{id}` | 200 / 404 / 422 |
| DELETE | `/api/juegos/{id}` | 204 / 404 (sus imágenes se borran en cascada) |
| GET | `/api/resumen` | `COUNT`, `AVG`, `GROUP BY compania` |
| POST | `/api/imagenes` | sube un archivo (multipart, campo `archivo`) → 201 `{url}` |
