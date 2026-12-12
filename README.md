# Catálogo de juegos

FastAPI + PostgreSQL (docker compose) + HTML/JS sin frameworks.

## Levantar

```bash
docker compose up -d                       # PostgreSQL (crea las tablas con db/init.sql)
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt   # solo la primera vez
.venv/bin/uvicorn app.main:app --reload --port 8000
```

- Página: http://localhost:8000/
- API / pruebas: http://localhost:8000/docs

## Dónde se guarda todo

- Juegos e imágenes (URLs): PostgreSQL, volumen `pgdata` (sobrevive reinicios).
- Imágenes subidas: `backend/uploads/` (se sirven en `/uploads/...`).

## API

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/juegos?compania=X` | lista ordenada por nombre, filtro con `WHERE` |
| GET | `/api/juegos/{id}` | 200 / 404 |
| POST | `/api/juegos` | 201 / 422 |
| PUT | `/api/juegos/{id}` | 200 / 404 / 422 |
| DELETE | `/api/juegos/{id}` | 204 / 404 (borra sus imágenes en cascada) |
| GET | `/api/resumen` | `COUNT`, `AVG`, `GROUP BY compania` |
| POST | `/api/imagenes` | sube un archivo (multipart, campo `archivo`) → 201 `{url}` |

Si reinicias la base desde cero: `docker compose down -v && docker compose up -d`.
