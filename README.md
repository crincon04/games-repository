# Games Repository

Aplicación web para registrar videojuegos: cada juego tiene nombre, compañía, descripción e imágenes, y se puede crear, consultar, editar y borrar.

> Este README tiene dos partes. La primera es el **enunciado del reto** y la escribimos nosotros. La segunda es la **documentación del proyecto** y la escribes tú, Federico, cuando la aplicación funcione.

---

## Parte 1 · Enunciado del reto

### Objetivo

Construir una aplicación con backend en **FastAPI**, frontend en **Nuxt** y base de datos **PostgreSQL** levantada con **docker compose**, para administrar un catálogo de videojuegos.

El diseño de la API, el modelo de datos y la estructura de carpetas los decides tú. Aquí solo está lo que la aplicación tiene que hacer.

### Stack obligatorio

| Capa | Tecnología |
|---|---|
| Backend | FastAPI (Python) |
| Frontend | Nuxt |
| Base de datos | PostgreSQL, con docker compose |

### Uso de IA

Puedes programar con IA. La regla es una: **todo lo que entra al repo lo tienes que poder explicar tú**, sin la IA al lado.

En cada PR voy a leer el código y te voy a preguntar por él directamente:

- Por qué está ahí una línea, no solo qué hace.
- Qué SQL corre detrás de una ruta. Si usas un ORM, muéstrame la consulta que genera.
- Qué pasa si cambio algo: un campo vacío, un id que no existe, una imagen rota.

Si no lo puedes explicar, esa parte se reescribe antes de mergear.

Al final hay una **revisión en vivo**: clonas el repo en limpio, lo levantas siguiendo tu README y, **sin IA**, agregas un campo nuevo que te pido en el momento, de la tabla a la pantalla.

### Antes de empezar: Git en la terminal

Todo el trabajo con Git lo haces desde la terminal, no con los botones del editor. Estos son los comandos que tienes que usar durante el reto.

**1. Moverte en la terminal**

```bash
pwd              # en qué carpeta estás
ls               # qué hay en ella
mkdir backend    # crea una carpeta
cd backend       # entra a ella
cd ..            # vuelve a la carpeta de arriba
```

**2. Practicar en una carpeta aparte**

Antes de tocar este repo, crea uno de práctica fuera de él. Ahí haces los pasos 3 a 5 sin miedo a dañar nada.

```bash
cd ~
mkdir practica-git
cd practica-git
git init -b main # convierte la carpeta en un repo, con la rama principal llamada main
```

**3. El ciclo de un cambio**

```bash
git status                   # qué archivos cambiaron y cuáles están preparados
git diff                     # qué líneas cambiaron y todavía no preparaste
git add notas.txt            # elige ese cambio para la próxima foto
git diff --staged            # qué va a entrar en el commit
git commit -m "Agrega notas" # toma la foto con un mensaje
git log --oneline --graph    # el historial de fotos
```

`add` todavía no guarda nada en el historial: solo prepara. Lo guarda `commit`.

**4. Ramas**

```bash
git switch -c prueba     # crea la rama prueba y se pasa a ella
# ... cambios y commits en prueba ...
git switch main          # vuelve a la principal
git merge prueba         # trae a main lo que hiciste en prueba
```

**5. Provocar un conflicto y resolverlo**

En `practica-git`, haz que dos ramas cambien **la misma línea** del mismo archivo:

```bash
echo "Mi juego favorito es Zelda" > favorito.txt
git add favorito.txt
git commit -m "Agrega favorito"

git switch -c otra-opinion
echo "Mi juego favorito es Mario" > favorito.txt
git commit -am "Cambia favorito a Mario"

git switch main
echo "Mi juego favorito es Tetris" > favorito.txt
git commit -am "Cambia favorito a Tetris"

git merge otra-opinion   # aquí aparece el conflicto
```

Git no adivina cuál línea queda: marca el archivo así y te deja decidir a ti.

```text
<<<<<<< HEAD
Mi juego favorito es Tetris
=======
Mi juego favorito es Mario
>>>>>>> otra-opinion
```

Edita el archivo para dejar lo que quieres que quede, borra las tres marcas y cierra el merge:

```bash
git add favorito.txt
git commit --no-edit     # usa el mensaje de merge que Git ya escribió
git log --oneline --graph
```

**6. `.gitignore`: lo que nunca se sube**

En la raíz del repo crea un `.gitignore` con, al menos, esto:

```gitignore
# Secretos
.env

# Python
.venv/
__pycache__/

# Nuxt / Node
node_modules/
.nuxt/
.output/
```

Si guardas en disco las imágenes que se suben, esa carpeta también va aquí.

Si alguna vez subes una contraseña, borrarla del archivo no basta: sigue en los commits anteriores y en GitHub. Hay que cambiarla y avisar.

### Requisitos funcionales

**1. Página principal**
- Explica de qué trata el proyecto.
- Muestra el catálogo de juegos registrados como tarjetas (imagen de portada, nombre y compañía), **ordenado por nombre**.
- Permite **filtrar el catálogo por compañía**. El filtro lo aplica la consulta a PostgreSQL (`WHERE`), no el frontend escondiendo tarjetas.
- Si no hay juegos, o el filtro no encuentra ninguno, lo dice y ofrece un acceso al formulario.

**2. Formulario de juego**
- Pide los campos:
  - **Nombre del juego** (obligatorio)
  - **Compañía** (obligatorio)
  - **Descripción general** (obligatorio)
  - **Calificación** (opcional; número entero de 1 a 10)
  - **Imágenes** (opcionales; puede haber varias)
- Cada imagen se agrega de una de dos formas, a elección de quien llena el formulario:
  - subiendo un archivo desde el computador, o
  - pegando la URL de una imagen.
- Si falta un campo obligatorio o la calificación está fuera de rango, el formulario no se envía y dice qué falta.
- El mismo formulario sirve para crear un juego y para editar uno existente (en ese caso aparece con los datos cargados).

**3. Un juego = una pestaña**
- Cada juego registrado aparece como una **pestaña en la barra de navegación**.
- Al hacer clic en la pestaña, o en su tarjeta del catálogo, se abre la **página propia del juego** con todos sus datos e imágenes.
- Al crear un juego, su pestaña aparece sin recargar la página a mano. Al borrarlo, desaparece.

**4. Editar y borrar**
- Desde la página del juego se puede **editar** (lleva al formulario) y **borrar**.
- Borrar pide confirmación antes de hacerlo.

**5. Persistencia**
- Los juegos y sus imágenes se guardan en PostgreSQL o en el backend, nunca solo en el navegador.
- Si se reinician los contenedores y los servidores, los datos siguen ahí, imágenes subidas incluidas.
- Las imágenes van en **su propia tabla**, enlazada al juego con una **llave foránea**. Al borrar un juego se borran también sus imágenes.

**6. Resumen por compañía**
- La página principal muestra, por cada compañía, cuántos juegos tiene y su calificación promedio, por ejemplo «Nintendo: 3 juegos · promedio 8,3».
- Los juegos sin calificación cuentan en el total, pero no en el promedio.
- El conteo y el promedio los calcula PostgreSQL con `COUNT`, `AVG` y `GROUP BY`, no el frontend recorriendo la lista.
- El resumen cambia solo al crear, editar o borrar un juego.

**7. La API es la que valida**
- El formulario avisa antes de enviar, pero quien decide es el backend: si alguien llama la API directo, sin pasar por la pantalla, las reglas se cumplen igual.
- Datos inválidos (falta el nombre, calificación de 15) → la API responde **422**.
- Un juego que no existe (por ejemplo, el id 999) → la API responde **404**.
- Crear un juego responde **201** con el juego creado.

### Orden de trabajo

Avanza en este orden y no pases al siguiente paso hasta que el anterior funcione. Si el tiempo no alcanza, se recorta la pantalla, nunca el backend.

1. **Base de datos:** PostgreSQL en docker compose, con las tablas de juegos e imágenes.
2. **API completa:** crear, listar (con filtro y orden), ver, editar, borrar y el resumen, todo probado en `/docs`, con sus 201, 404 y 422.
3. **Pantalla:** catálogo, resumen y formulario, con imágenes por URL.
4. **Pestañas** y página propia de cada juego, con editar y borrar.
5. **Subir imágenes desde el computador**, de último.

### Criterios de aceptación

Tu entrega está lista cuando todo esto se cumple:

- [ ] Con las instrucciones de la Parte 2, alguien que clona el repo levanta la base, el backend y el frontend sin pedirte ayuda.
- [ ] La página principal describe el proyecto y lista los juegos como tarjetas, ordenadas por nombre.
- [ ] El filtro por compañía muestra solo los juegos de esa compañía, y el filtrado ocurre en la consulta.
- [ ] Se crea un juego con imagen subida y otro con imagen por URL, y ambas imágenes se ven.
- [ ] El formulario rechaza el envío si falta nombre, compañía o descripción, o si la calificación está fuera de 1 a 10.
- [ ] Desde `/docs`, la API responde 201 al crear, 422 con datos inválidos y 404 con un id que no existe.
- [ ] Las imágenes están en su propia tabla con llave foránea, y borrar un juego borra sus imágenes.
- [ ] Cada juego tiene su pestaña y su página propia.
- [ ] Editar un juego cambia sus datos en la tarjeta, en la pestaña y en su página.
- [ ] Borrar un juego pide confirmación y lo quita del catálogo y de la barra.
- [ ] El resumen por compañía muestra el total y el promedio, sale de una consulta con `COUNT`, `AVG` y `GROUP BY`, y cambia al crear, editar o borrar.
- [ ] Tras `docker compose down` y `docker compose up` los juegos siguen existiendo.
- [ ] El repo no tiene contraseñas ni archivos `.env` commiteados (usa un `.env.example`).
- [ ] Hay un `.gitignore` en la raíz que deja fuera, al menos, lo de la sección `.gitignore` de arriba.
- [ ] El historial tiene commits pequeños con mensajes que dicen qué cambió, nada de «cambios» o «fix».
- [ ] En la descripción del PR pegaste la salida de `git log --oneline --graph` de `practica-git`, donde se ven la rama `otra-opinion` y el merge del conflicto resuelto.
- [ ] Hay un issue por cada requisito funcional, y cada uno lo cerró un PR.
- [ ] Puedes explicar, sin IA, el SQL detrás de cada ruta de la API.
- [ ] Pasas la revisión en vivo: agregas un campo nuevo de punta a punta sin IA.

### Cómo entregar

1. Antes de escribir código, abre en GitHub **un issue por cada requisito funcional** (los siete de arriba), con su checklist.
2. Para cada parte del trabajo, actualiza `main` y saca una rama nueva desde ahí:

   ```bash
   git switch main
   git fetch          # mira qué hay nuevo en GitHub sin tocar tu rama
   git pull           # trae esos cambios y los junta a tu main
   git switch -c feat/api-juegos
   ```

3. Haz commits pequeños con mensajes que digan qué cambia.
4. Abre un pull request hacia `main`. El título sigue [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/): `feat: agrega formulario de juegos`, `fix: corrige borrado sin confirmación`, `docs: documenta cómo levantar el proyecto`. En la descripción va la checklist de criterios que cubre, y una línea `Closes #N` por cada issue que cierra.
5. Espera la revisión y atiende cada comentario con un commit nuevo en la misma rama.
6. Cuando el PR esté aprobado, lo mergeas tú. Así haces el ciclo completo. `main` está protegida: sin aprobación, GitHub no te deja mergear.

---

## Parte 2 · Documentación del proyecto

> ✍️ **La escribe Federico.** Reemplaza este bloque cuando la aplicación funcione. Como mínimo debe tener:
>
> - Qué es la aplicación y una captura de pantalla.
> - Requisitos para correrla (versiones de Python, Node y Docker).
> - Pasos para levantarla desde cero: variables de entorno, base de datos, backend y frontend.
> - Estructura de carpetas, explicada en pocas líneas.
> - Endpoints de la API: método, ruta, qué hace y qué SQL corre (si usas un ORM, cómo ver la consulta que genera).
> - Decisiones que tomaste y por qué (por ejemplo, dónde guardas las imágenes subidas).

Que es la aplicacion?
Es una aplicacion que registra videojuegos que suben los usuarios de el 1 a el 10, con imagenes que pueden ser subidas desde mi computador o con una url, cada juego tiene su propio apartado, y hay un resumen por compañia
![alt text](image.png)

Requisitos para correrla
Docker con docker compose Version Minima: Docker 20+, fue probado con docker 29.1 compose para PostgreSQL
Python Version minima: 3.10 o superior, probado con 3.14 para el backend, (FastAPI)
Node.Js con npm Version Minima: 20.19 + o 22.12 + probado con 26.14 para el front end (Nuxt 4)

Pasos para levantarla desde 0:
1. Clonar el repositorio: git clone https://github.com/crincon04/games-repository.git
2. Crear el archivo .env cp .env.example .env
3. Levantar la base de datos: docker compose up -d
4.levantar el backend 
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
Deja esa terminal abierta. La API queda en http://localhost:8000/docs.
5. Levantar el front end
cd frontend
npm install
npm run dev
Deja esa terminal abierta también.

6. Abrir la aplicación

Entra a http://localhost:3000.

Las siguientes veces ya no necesitas los pasos 1 y 2, ni venv, pip install o npm install. Basta con:

docker compose up -d
en backend/: .venv/bin/uvicorn app.main:app --reload --port 8000
en frontend/: npm run dev

Estructura de las carpetas:
db/ define las tablas y docker-compose.yml corre PostgreSQL.
backend/ es la API: recibe las peticiones, valida los datos, ejecuta el SQL y guarda las imágenes subidas.
frontend/ es la interfaz en Nuxt. Cada archivo de pages/ es una ruta de la app: los corchetes de [id] marcan la parte de la URL que cambia según el juego (/juegos/5), y components/ guarda las piezas que se reutilizan.

Endpoints de la API:
API

El SQL está escrito a mano en backend/app/main.py; no se usa ORM.

GET /api/juegos: lista los juegos ordenados por nombre. Con ?compania=X filtra por compañía.
SELECT ... FROM juegos WHERE compania = X ORDER BY nombre
GET /api/juegos/{id}: muestra un juego con sus imágenes. Si no existe, responde 404.
SELECT ... FROM juegos WHERE id = X
POST /api/juegos: crea un juego. Responde 201, o 422 si los datos son inválidos.
INSERT INTO juegos ...
PUT /api/juegos/{id}: edita un juego.
UPDATE juegos ... WHERE id = X
DELETE /api/juegos/{id}: borra un juego, y sus imágenes se borran con él.
DELETE FROM juegos WHERE id = X
GET /api/resumen: cuenta los juegos y saca el promedio de calificación por compañía.
SELECT compania, COUNT(*), AVG(calificacion) FROM juegos GROUP BY compania
POST /api/imagenes: sube una imagen y devuelve su URL. No usa SQL.

Decisiones que tome y porque:
en una parte de el proyecto mientras desarrollaba, note que la UI se veia bastante mal, por lo que decidi usar una skill para que cambiara y sea mas moderna, pero que tampoco parezca muy desarrollada con IA, esto mas que nada para darle un toque unico a la aplicacion.