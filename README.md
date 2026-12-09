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
- Muestra el catálogo de juegos registrados como tarjetas (imagen de portada, nombre y compañía).
- Si no hay juegos, lo dice y ofrece un acceso al formulario.

**2. Formulario de juego**
- Pide los campos:
  - **Nombre del juego** (obligatorio)
  - **Compañía** (obligatorio)
  - **Descripción general** (obligatorio)
  - **Imágenes** (opcionales; puede haber varias)
- Cada imagen se agrega de una de dos formas, a elección de quien llena el formulario:
  - subiendo un archivo desde el computador, o
  - pegando la URL de una imagen.
- Si falta un campo obligatorio, el formulario no se envía y dice qué falta.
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

**6. Resumen por compañía**
- La página principal muestra cuántos juegos hay registrados de cada compañía, por ejemplo «Nintendo: 3 · Sega: 1».
- El conteo lo calcula PostgreSQL con `COUNT` y `GROUP BY`, no el frontend recorriendo la lista.
- El resumen cambia solo al crear, editar o borrar un juego.

### Criterios de aceptación

Tu entrega está lista cuando todo esto se cumple:

- [ ] Con las instrucciones de la Parte 2, alguien que clona el repo levanta la base, el backend y el frontend sin pedirte ayuda.
- [ ] La página principal describe el proyecto y lista los juegos como tarjetas.
- [ ] Se crea un juego con imagen subida y otro con imagen por URL, y ambas imágenes se ven.
- [ ] El formulario rechaza el envío si falta nombre, compañía o descripción.
- [ ] Cada juego tiene su pestaña y su página propia.
- [ ] Editar un juego cambia sus datos en la tarjeta, en la pestaña y en su página.
- [ ] Borrar un juego pide confirmación y lo quita del catálogo y de la barra.
- [ ] El resumen por compañía sale de una consulta con `COUNT` y `GROUP BY`, y cambia al crear, editar o borrar.
- [ ] Tras `docker compose down` y `docker compose up` los juegos siguen existiendo.
- [ ] El repo no tiene contraseñas ni archivos `.env` commiteados (usa un `.env.example`).
- [ ] Hay un `.gitignore` en la raíz que deja fuera, al menos, lo de la sección 6.
- [ ] El historial tiene commits pequeños con mensajes que dicen qué cambió, nada de «cambios» o «fix».
- [ ] En la descripción del PR pegaste la salida de `git log --oneline --graph` de `practica-git`, donde se ven la rama `otra-opinion` y el merge del conflicto resuelto.

### Cómo entregar

1. Trabaja en una rama propia, por ejemplo `feat/catalogo-juegos`.
2. Haz commits pequeños con mensajes que digan qué cambia.
3. Abre un pull request hacia `main`. El título sigue [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/): `feat: agrega formulario de juegos`, `fix: corrige borrado sin confirmación`, `docs: documenta cómo levantar el proyecto`. En la descripción va la checklist de criterios marcada.
4. Espera la revisión y atiende cada comentario con un commit nuevo en la misma rama.
5. Cuando el PR esté aprobado, lo mergeas tú. Así haces el ciclo completo.

---

## Parte 2 · Documentación del proyecto

> ✍️ **La escribe Federico.** Reemplaza este bloque cuando la aplicación funcione. Como mínimo debe tener:
>
> - Qué es la aplicación y una captura de pantalla.
> - Requisitos para correrla (versiones de Python, Node y Docker).
> - Pasos para levantarla desde cero: variables de entorno, base de datos, backend y frontend.
> - Estructura de carpetas, explicada en pocas líneas.
> - Endpoints de la API (método, ruta y qué hace).
> - Decisiones que tomaste y por qué (por ejemplo, dónde guardas las imágenes subidas).
