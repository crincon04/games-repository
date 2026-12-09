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

### Criterios de aceptación

Tu entrega está lista cuando todo esto se cumple:

- [ ] Con las instrucciones de la Parte 2, alguien que clona el repo levanta la base, el backend y el frontend sin pedirte ayuda.
- [ ] La página principal describe el proyecto y lista los juegos como tarjetas.
- [ ] Se crea un juego con imagen subida y otro con imagen por URL, y ambas imágenes se ven.
- [ ] El formulario rechaza el envío si falta nombre, compañía o descripción.
- [ ] Cada juego tiene su pestaña y su página propia.
- [ ] Editar un juego cambia sus datos en la tarjeta, en la pestaña y en su página.
- [ ] Borrar un juego pide confirmación y lo quita del catálogo y de la barra.
- [ ] Tras `docker compose down` y `docker compose up` los juegos siguen existiendo.
- [ ] El repo no tiene contraseñas ni archivos `.env` commiteados (usa un `.env.example`).

### Cómo entregar

1. Trabaja en una rama propia, por ejemplo `feat/catalogo-juegos`.
2. Haz commits pequeños con mensajes que digan qué cambia.
3. Abre un pull request hacia `main`, con la checklist de criterios marcada en la descripción.
4. No mergees tú: el PR queda abierto para revisión.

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
