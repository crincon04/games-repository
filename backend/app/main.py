"""API del catálogo de juegos (FastAPI + PostgreSQL)."""

import os
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated
from urllib.parse import urlparse

from fastapi import FastAPI, File, HTTPException, Query, Response, UploadFile, status
from dotenv import load_dotenv
from fastapi.staticfiles import StaticFiles
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from pydantic import BaseModel, Field, StrictInt, StringConstraints, field_validator

BASE_DIR = Path(__file__).resolve().parent.parent          # backend/
load_dotenv(BASE_DIR.parent / ".env")                       # .env en la raíz del proyecto
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", BASE_DIR / "uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("Falta DATABASE_URL: copia .env.example como .env en la raíz del proyecto")

# Sin SVG a propósito: un SVG puede llevar <script> y ejecutarlo en el navegador (XSS).
def extension_de_imagen(contenido: bytes) -> str | None:
    """Mira los primeros bytes del archivo (su «firma») y dice qué imagen es.

    No se usa el content_type ni el nombre del archivo: los manda el cliente
    y se pueden falsificar. Devuelve None si no es una imagen permitida.
    """
    if contenido.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if contenido.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if contenido.startswith((b"GIF87a", b"GIF89a")):
        return ".gif"
    if contenido[:4] == b"RIFF" and contenido[8:12] == b"WEBP":
        return ".webp"
    if contenido[4:8] == b"ftyp" and contenido[8:12] in (b"avif", b"avis"):
        return ".avif"
    return None

MAX_BYTES = 10 * 1024 * 1024  # 10 MB por imagen
# Una imagen subida que ningún juego usa se borra cuando pasa este tiempo.
# Se espera un rato porque el formulario sube la imagen antes de guardar el juego.
MINUTOS_GRACIA = 60

# check_connection: si PostgreSQL se reinició, descarta conexiones muertas y abre nuevas.
pool = ConnectionPool(
    DATABASE_URL,
    open=False,
    kwargs={"row_factory": dict_row},
    check=ConnectionPool.check_connection,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    pool.open(wait=True)
    _limpiar_subidas_huerfanas()
    yield
    pool.close()


app = FastAPI(title="Catálogo de juegos", lifespan=lifespan)


# ---------- Modelos ----------

Texto = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class JuegoIn(BaseModel):
    nombre: Texto
    compania: Texto
    descripcion: Texto
    # StrictInt: solo enteros de verdad (rechaza true, "8" y 8.5)
    calificacion: StrictInt | None = Field(default=None, ge=1, le=10)
    imagenes: list[Texto] = Field(default_factory=list, description="URLs de las imágenes")

    @field_validator("imagenes")
    @classmethod
    def urls_validas(cls, urls: list[str]) -> list[str]:
        for url in urls:
            if url.startswith("/uploads/"):
                if not (UPLOAD_DIR / Path(url).name).is_file():
                    raise ValueError(f"la imagen subida {url} no existe")
            elif urlparse(url).scheme not in ("http", "https") or not urlparse(url).netloc:
                raise ValueError(f"'{url}' no es una URL válida (debe empezar con http:// o https://)")
        return urls

    model_config = {
        "json_schema_extra": {
            "example": {
                "nombre": "Mario Kart 8",
                "compania": "Nintendo",
                "descripcion": "Carreras de karts.",
                "calificacion": 9,
                "imagenes": ["https://example.com/portada.jpg"],
            }
        }
    }


class Imagen(BaseModel):
    id: int
    url: str


class Juego(BaseModel):
    id: int
    nombre: str
    compania: str
    descripcion: str
    calificacion: int | None
    imagenes: list[Imagen]


class JuegoResumen(BaseModel):
    id: int
    nombre: str
    compania: str
    calificacion: int | None
    portada: str | None


class ResumenCompania(BaseModel):
    compania: str
    total: int
    promedio: float | None


class Subida(BaseModel):
    url: str


# ---------- Helpers ----------

def _cargar_juego(cur, juego_id: int) -> dict:
    cur.execute(
        "SELECT id, nombre, compania, descripcion, calificacion FROM juegos WHERE id = %s",
        (juego_id,),
    )
    juego = cur.fetchone()
    if juego is None:
        raise HTTPException(status_code=404, detail=f"No existe el juego {juego_id}")
    cur.execute(
        "SELECT id, url FROM imagenes WHERE juego_id = %s ORDER BY orden, id",
        (juego_id,),
    )
    juego["imagenes"] = cur.fetchall()
    return juego


def _normalizar_compania(cur, compania: str, excluir_id: int | None = None) -> str:
    """Si ya hay un juego con esa compañía escrita con otras mayúsculas,
    devuelve como ya está guardada ("nintendo" -> "Nintendo"). Si no, la deja igual.

    excluir_id: al editar se ignora el propio juego, para poder corregir
    las mayúsculas de una compañía que solo tiene ese juego.
    """
    cur.execute(
        """SELECT compania FROM juegos
           WHERE lower(compania) = lower(%s) AND id <> %s
           ORDER BY id LIMIT 1""",
        (compania, excluir_id or 0),
    )
    fila = cur.fetchone()
    return fila["compania"] if fila else compania


def _guardar_imagenes(cur, juego_id: int, urls: list[str]) -> None:
    for orden, url in enumerate(urls):
        cur.execute(
            "INSERT INTO imagenes (juego_id, url, orden) VALUES (%s, %s, %s)",
            (juego_id, url, orden),
        )


def _borrar_archivos(urls: list[str]) -> None:
    """Borra del disco las imágenes subidas que ya no usa nadie."""
    for url in urls:
        if url.startswith("/uploads/"):
            ruta = UPLOAD_DIR / Path(url).name
            ruta.unlink(missing_ok=True)


def _limpiar_subidas_huerfanas() -> None:
    """Borra de uploads/ las imágenes que ningún juego usa y que tienen más de
    MINUTOS_GRACIA minutos. Pasa cuando alguien sube una imagen y después
    cancela el formulario, o cuando falla el guardado del juego."""
    with pool.connection() as conn, conn.cursor() as cur:
        cur.execute("SELECT url FROM imagenes WHERE url LIKE '/uploads/%%'")
        en_uso = {Path(fila["url"]).name for fila in cur.fetchall()}
    limite = time.time() - MINUTOS_GRACIA * 60
    for archivo in UPLOAD_DIR.iterdir():
        if archivo.is_file() and archivo.name not in en_uso and archivo.stat().st_mtime < limite:
            archivo.unlink(missing_ok=True)


def _urls_huerfanas(cur, urls: list[str]) -> list[str]:
    huerfanas = []
    for url in urls:
        cur.execute("SELECT 1 FROM imagenes WHERE url = %s LIMIT 1", (url,))
        if cur.fetchone() is None:
            huerfanas.append(url)
    return huerfanas


# ---------- Endpoints de juegos ----------

@app.get("/api/juegos", response_model=list[JuegoResumen], tags=["juegos"])
def listar_juegos(compania: str | None = Query(default=None, description="Filtra por compañía")):
    sql = """
        SELECT j.id, j.nombre, j.compania, j.calificacion,
               (SELECT i.url FROM imagenes i WHERE i.juego_id = j.id
                ORDER BY i.orden, i.id LIMIT 1) AS portada
        FROM juegos j
    """
    params: list = []
    if compania and compania.strip():
        sql += " WHERE lower(j.compania) = lower(%s)"  # sin importar mayúsculas, igual que el resumen
        params.append(compania.strip())
    sql += " ORDER BY lower(j.nombre), j.id"
    with pool.connection() as conn, conn.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchall()


@app.get("/api/juegos/{juego_id}", response_model=Juego, tags=["juegos"])
def ver_juego(juego_id: int):
    with pool.connection() as conn, conn.cursor() as cur:
        return _cargar_juego(cur, juego_id)


@app.post("/api/juegos", response_model=Juego, status_code=status.HTTP_201_CREATED, tags=["juegos"])
def crear_juego(datos: JuegoIn):
    with pool.connection() as conn, conn.cursor() as cur:
        compania = _normalizar_compania(cur, datos.compania)
        cur.execute(
            """INSERT INTO juegos (nombre, compania, descripcion, calificacion)
               VALUES (%s, %s, %s, %s) RETURNING id""",
            (datos.nombre, compania, datos.descripcion, datos.calificacion),
        )
        juego_id = cur.fetchone()["id"]
        _guardar_imagenes(cur, juego_id, datos.imagenes)
        return _cargar_juego(cur, juego_id)


@app.put("/api/juegos/{juego_id}", response_model=Juego, tags=["juegos"])
def editar_juego(juego_id: int, datos: JuegoIn):
    with pool.connection() as conn, conn.cursor() as cur:
        anteriores = [i["url"] for i in _cargar_juego(cur, juego_id)["imagenes"]]
        compania = _normalizar_compania(cur, datos.compania, excluir_id=juego_id)
        cur.execute(
            """UPDATE juegos SET nombre = %s, compania = %s, descripcion = %s, calificacion = %s
               WHERE id = %s""",
            (datos.nombre, compania, datos.descripcion, datos.calificacion, juego_id),
        )
        cur.execute("DELETE FROM imagenes WHERE juego_id = %s", (juego_id,))
        _guardar_imagenes(cur, juego_id, datos.imagenes)
        juego = _cargar_juego(cur, juego_id)
        quitadas = [u for u in anteriores if u not in datos.imagenes]
        huerfanas = _urls_huerfanas(cur, quitadas)
    _borrar_archivos(huerfanas)
    return juego


@app.delete("/api/juegos/{juego_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["juegos"])
def borrar_juego(juego_id: int):
    with pool.connection() as conn, conn.cursor() as cur:
        urls = [i["url"] for i in _cargar_juego(cur, juego_id)["imagenes"]]
        # ON DELETE CASCADE borra también sus filas en "imagenes"
        cur.execute("DELETE FROM juegos WHERE id = %s", (juego_id,))
        huerfanas = _urls_huerfanas(cur, urls)
    _borrar_archivos(huerfanas)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Resumen por compañía ----------

@app.get("/api/resumen", response_model=list[ResumenCompania], tags=["resumen"])
def resumen():
    with pool.connection() as conn, conn.cursor() as cur:
        cur.execute(
            # GROUP BY lower(...): "nintendo" y "Nintendo" cuentan como una sola compañía.
            # MIN(compania) elige un solo nombre para mostrar del grupo.
            """SELECT MIN(compania) AS compania,
                      COUNT(*)::int AS total,
                      ROUND(AVG(calificacion), 1)::float AS promedio
               FROM juegos
               GROUP BY lower(compania)
               ORDER BY lower(compania)"""
        )
        return cur.fetchall()


# ---------- Subida de imágenes ----------

@app.post("/api/imagenes", response_model=Subida, status_code=status.HTTP_201_CREATED, tags=["imagenes"])
async def subir_imagen(archivo: UploadFile = File(...)):
    _limpiar_subidas_huerfanas()  # aprovecha cada subida para limpiar las abandonadas
    contenido = await archivo.read()
    if not contenido:
        raise HTTPException(status_code=422, detail="El archivo está vacío")
    if len(contenido) > MAX_BYTES:
        raise HTTPException(status_code=422, detail="La imagen supera los 10 MB")
    # El tipo se decide por el contenido real, no por lo que diga el navegador.
    extension = extension_de_imagen(contenido)
    if extension is None:
        raise HTTPException(status_code=422, detail="El archivo debe ser una imagen (jpg, png, gif, webp o avif)")
    nombre = f"{uuid.uuid4().hex}{extension}"
    (UPLOAD_DIR / nombre).write_bytes(contenido)
    return {"url": f"/uploads/{nombre}"}


# ---------- Imágenes subidas (se sirven como archivos) ----------

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
