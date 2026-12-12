// Catálogo de juegos — frontend sin frameworks.
// Rutas (hash): #/  ·  #/?compania=X  ·  #/juego/ID  ·  #/nuevo  ·  #/editar/ID

const API = "/api";
const vista = document.getElementById("vista");

const NOMBRES_CAMPO = {
  nombre: "Nombre del juego",
  compania: "Compañía",
  descripcion: "Descripción general",
  calificacion: "Calificación",
  imagenes: "Imágenes",
};

// ---------- utilidades ----------

function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function formatoPromedio(n) {
  return n == null ? "sin calificación" : n.toLocaleString("es", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Llama a la API; si responde con error lanza un Error con los mensajes legibles.
async function api(ruta, opciones = {}) {
  const resp = await fetch(API + ruta, opciones);
  if (resp.status === 204) return null;
  const datos = await resp.json().catch(() => null);
  if (!resp.ok) {
    const err = new Error(`Error ${resp.status}`);
    err.status = resp.status;
    err.mensajes = mensajesDeError(datos);
    throw err;
  }
  return datos;
}

function mensajesDeError(datos) {
  if (!datos || !datos.detail) return ["Error desconocido del servidor"];
  if (typeof datos.detail === "string") return [datos.detail];
  return datos.detail.map((e) => {
    const campo = e.loc?.[1];
    const nombre = NOMBRES_CAMPO[campo] || campo || "Dato";
    if (e.type === "missing" || e.type === "string_too_short") return `${nombre}: es obligatorio.`;
    if (campo === "calificacion") return `${nombre}: debe ser un número entero de 1 a 10.`;
    return `${nombre}: ${e.msg}`;
  });
}

function mostrarErrorGeneral(err) {
  const lista = (err.mensajes || [err.message]).map((m) => `<li>${esc(m)}</li>`).join("");
  vista.innerHTML = `<div class="errores"><ul>${lista}</ul></div><p><a href="#/">Volver al inicio</a></p>`;
}

// ---------- pestañas ----------

async function actualizarPestanas() {
  const juegos = await api("/juegos");
  document.getElementById("pestanas-juegos").innerHTML = juegos
    .map((j) => `<a href="#/juego/${j.id}" data-ruta="juego-${j.id}">${esc(j.nombre)}</a>`)
    .join(" ");
  marcarPestanaActiva();
}

function marcarPestanaActiva() {
  const hash = location.hash || "#/";
  let actual = "inicio";
  if (hash.startsWith("#/nuevo")) actual = "nuevo";
  const m = hash.match(/^#\/(?:juego|editar)\/(\d+)/);
  if (m) actual = `juego-${m[1]}`;
  document.querySelectorAll("#pestanas a").forEach((a) => {
    a.classList.toggle("activa", a.dataset.ruta === actual);
  });
}

// ---------- página principal ----------

async function vistaInicio(params) {
  const compania = params.get("compania") || "";
  const consulta = compania ? `?compania=${encodeURIComponent(compania)}` : "";
  const [juegos, resumen] = await Promise.all([api("/juegos" + consulta), api("/resumen")]);

  const opciones = resumen
    .map((r) => `<option value="${esc(r.compania)}" ${r.compania.toLowerCase() === compania.toLowerCase() ? "selected" : ""}>${esc(r.compania)}</option>`)
    .join("");

  const resumenHtml = resumen.length
    ? `<ul>${resumen.map((r) => `<li><strong>${esc(r.compania)}</strong>: ${r.total} ${r.total === 1 ? "juego" : "juegos"} · promedio ${formatoPromedio(r.promedio)}</li>`).join("")}</ul>`
    : "<p>Todavía no hay compañías.</p>";

  let catalogo;
  if (juegos.length === 0) {
    const motivo = compania
      ? `No hay juegos de la compañía «${esc(compania)}».`
      : "Todavía no hay juegos registrados.";
    catalogo = `<p class="aviso">${motivo} <a href="#/nuevo">Agregar un juego</a></p>`;
  } else {
    catalogo = `<ul class="tarjetas">${juegos.map((j) => `
      <li><a class="tarjeta" href="#/juego/${j.id}">
        ${j.portada ? `<img src="${esc(j.portada)}" alt="Portada de ${esc(j.nombre)}" loading="lazy">` : `<span class="sin-imagen">Sin imagen</span>`}
        <div><strong>${esc(j.nombre)}</strong><br>${esc(j.compania)}</div>
      </a></li>`).join("")}</ul>`;
  }

  vista.innerHTML = `
    <h1>Catálogo de juegos</h1>
    <p>Este proyecto es un catálogo de videojuegos. Puedes registrar juegos con su compañía,
       una descripción, una calificación de 1 a 10 e imágenes (subidas desde tu computador o por URL).
       Cada juego tiene su propia pestaña arriba, y abajo ves un resumen por compañía.</p>

    <h2>Resumen por compañía</h2>
    ${resumenHtml}

    <h2>Juegos</h2>
    <form id="filtro">
      <label for="f-compania" style="display:inline">Filtrar por compañía:</label>
      <select id="f-compania" name="compania">
        <option value="">Todas</option>
        ${opciones}
      </select>
    </form>
    ${catalogo}
    <p><a href="#/nuevo">+ Agregar juego</a></p>
  `;

  document.getElementById("f-compania").addEventListener("change", (e) => {
    const valor = e.target.value;
    location.hash = valor ? `#/?compania=${encodeURIComponent(valor)}` : "#/";
  });
}

// ---------- página de un juego ----------

async function vistaJuego(id) {
  const j = await api(`/juegos/${id}`);
  vista.innerHTML = `
    <h1>${esc(j.nombre)}</h1>
    <p><strong>Compañía:</strong> ${esc(j.compania)}</p>
    <p><strong>Calificación:</strong> ${j.calificacion == null ? "Sin calificación" : `${j.calificacion} / 10`}</p>
    <p><strong>Descripción:</strong></p>
    <p style="white-space: pre-wrap">${esc(j.descripcion)}</p>
    <h2>Imágenes</h2>
    ${j.imagenes.length
      ? `<div class="galeria">${j.imagenes.map((i) => `<a href="${esc(i.url)}" target="_blank" rel="noopener"><img src="${esc(i.url)}" alt="Imagen de ${esc(j.nombre)}"></a>`).join("")}</div>`
      : "<p>Este juego no tiene imágenes.</p>"}
    <p>
      <a href="#/editar/${j.id}"><button type="button">Editar</button></a>
      <button type="button" id="borrar">Borrar</button>
    </p>
  `;
  document.getElementById("borrar").addEventListener("click", async () => {
    if (!confirm(`¿Seguro que quieres borrar «${j.nombre}»? Esto no se puede deshacer.`)) return;
    try {
      await api(`/juegos/${j.id}`, { method: "DELETE" });
      await actualizarPestanas();
      location.hash = "#/";
    } catch (err) {
      alert("No se pudo borrar: " + (err.mensajes || [err.message]).join(" "));
    }
  });
}

// ---------- formulario (crear / editar) ----------

let contadorFilas = 0;

function filaImagenHtml(url = "") {
  const n = ++contadorFilas;
  const modo = url ? "url" : "archivo";
  return `
    <div class="fila-imagen" data-fila="${n}">
      <label style="display:inline;font-weight:normal"><input type="radio" name="modo-${n}" value="archivo" ${modo === "archivo" ? "checked" : ""}> Subir archivo</label>
      <label style="display:inline;font-weight:normal"><input type="radio" name="modo-${n}" value="url" ${modo === "url" ? "checked" : ""}> Pegar URL</label>
      <button type="button" class="quitar" style="float:right">Quitar</button>
      <div class="campo-archivo" ${modo === "archivo" ? "" : "hidden"}><input type="file" accept="image/*"></div>
      <div class="campo-url" ${modo === "url" ? "" : "hidden"}><input type="url" placeholder="https://…" value="${esc(url)}"></div>
      <img class="vista-previa" alt="" ${url ? `src="${esc(url)}"` : "hidden"}>
    </div>`;
}

function conectarFila(fila) {
  const previa = fila.querySelector(".vista-previa");
  const inputArchivo = fila.querySelector("input[type=file]");
  const inputUrl = fila.querySelector("input[type=url]");

  const refrescarPrevia = () => {
    const modo = fila.querySelector("input[type=radio]:checked").value;
    let src = "";
    if (modo === "archivo" && inputArchivo.files[0]) src = URL.createObjectURL(inputArchivo.files[0]);
    if (modo === "url" && inputUrl.value.trim()) src = inputUrl.value.trim();
    previa.hidden = !src;
    if (src) previa.src = src; else previa.removeAttribute("src");
  };

  fila.querySelectorAll("input[type=radio]").forEach((r) => r.addEventListener("change", () => {
    fila.querySelector(".campo-archivo").hidden = r.value !== "archivo";
    fila.querySelector(".campo-url").hidden = r.value !== "url";
    refrescarPrevia();
  }));
  inputArchivo.addEventListener("change", refrescarPrevia);
  inputUrl.addEventListener("change", refrescarPrevia);
  fila.querySelector(".quitar").addEventListener("click", () => fila.remove());
}

function agregarFila(contenedor, url = "") {
  contenedor.insertAdjacentHTML("beforeend", filaImagenHtml(url));
  conectarFila(contenedor.lastElementChild);
}

function urlValida(texto) {
  if (texto.startsWith("/uploads/")) return true;
  try {
    const u = new URL(texto);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

async function vistaFormulario(id = null) {
  const juego = id ? await api(`/juegos/${id}`) : null;
  const titulo = juego ? `Editar «${esc(juego.nombre)}»` : "Nuevo juego";

  vista.innerHTML = `
    <h1>${titulo}</h1>
    <div id="errores"></div>
    <form id="form-juego" novalidate>
      <label for="nombre">Nombre del juego *</label>
      <input type="text" id="nombre" name="nombre" value="${esc(juego?.nombre)}">

      <label for="compania">Compañía *</label>
      <input type="text" id="compania" name="compania" list="lista-companias" value="${esc(juego?.compania)}">
      <datalist id="lista-companias"></datalist>

      <label for="descripcion">Descripción general *</label>
      <textarea id="descripcion" name="descripcion">${esc(juego?.descripcion)}</textarea>

      <label for="calificacion">Calificación (opcional, entero de 1 a 10)</label>
      <input type="number" id="calificacion" name="calificacion" min="1" max="10" step="1" value="${juego?.calificacion ?? ""}">

      <label>Imágenes (opcionales)</label>
      <div id="filas-imagenes"></div>
      <button type="button" id="agregar-imagen">+ Agregar imagen</button>

      <p>
        <button type="submit" id="guardar">${juego ? "Guardar cambios" : "Crear juego"}</button>
        <a href="${juego ? `#/juego/${juego.id}` : "#/"}">Cancelar</a>
      </p>
      <p><small>* obligatorio</small></p>
    </form>
  `;

  // Sugerencias de compañías existentes
  api("/resumen").then((r) => {
    document.getElementById("lista-companias").innerHTML = r.map((c) => `<option value="${esc(c.compania)}">`).join("");
  }).catch(() => {});

  const filas = document.getElementById("filas-imagenes");
  (juego?.imagenes || []).forEach((img) => agregarFila(filas, img.url));
  document.getElementById("agregar-imagen").addEventListener("click", () => agregarFila(filas));

  document.getElementById("form-juego").addEventListener("submit", (e) => {
    e.preventDefault();
    enviarFormulario(juego);
  });
}

function mostrarErrores(mensajes) {
  const caja = document.getElementById("errores");
  if (!mensajes.length) { caja.innerHTML = ""; return; }
  caja.innerHTML = `<div class="errores"><strong>No se pudo guardar:</strong><ul>${mensajes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div>`;
  caja.scrollIntoView({ behavior: "smooth" });
}

async function enviarFormulario(juego) {
  const form = document.getElementById("form-juego");
  const nombre = form.nombre.value.trim();
  const compania = form.compania.value.trim();
  const descripcion = form.descripcion.value.trim();
  const califTexto = form.calificacion.value.trim();

  // --- validación en pantalla (la API vuelve a validar) ---
  const errores = [];
  if (!nombre) errores.push("Falta el nombre del juego.");
  if (!compania) errores.push("Falta la compañía.");
  if (!descripcion) errores.push("Falta la descripción general.");
  let calificacion = null;
  if (califTexto !== "" || form.calificacion.validity.badInput) {
    const n = Number(califTexto);
    if (!Number.isInteger(n) || n < 1 || n > 10) errores.push("La calificación debe ser un número entero de 1 a 10.");
    else calificacion = n;
  }

  const pendientes = []; // { tipo: "url", url } | { tipo: "archivo", file }
  document.querySelectorAll(".fila-imagen").forEach((fila, i) => {
    const modo = fila.querySelector("input[type=radio]:checked").value;
    if (modo === "archivo") {
      const file = fila.querySelector("input[type=file]").files[0];
      if (!file) errores.push(`Imagen ${i + 1}: elige un archivo o quita la fila.`);
      else if (!file.type.startsWith("image/")) errores.push(`Imagen ${i + 1}: el archivo no es una imagen.`);
      else pendientes.push({ tipo: "archivo", file });
    } else {
      const url = fila.querySelector("input[type=url]").value.trim();
      if (!url) errores.push(`Imagen ${i + 1}: pega una URL o quita la fila.`);
      else if (!urlValida(url)) errores.push(`Imagen ${i + 1}: la URL no es válida (debe empezar con http:// o https://).`);
      else pendientes.push({ tipo: "url", url });
    }
  });

  if (errores.length) { mostrarErrores(errores); return; }
  mostrarErrores([]);

  const boton = document.getElementById("guardar");
  boton.disabled = true;
  boton.textContent = "Guardando…";

  try {
    // Primero se suben los archivos; la API devuelve la URL de cada uno.
    const imagenes = [];
    for (const p of pendientes) {
      if (p.tipo === "url") { imagenes.push(p.url); continue; }
      const datos = new FormData();
      datos.append("archivo", p.file);
      const subida = await api("/imagenes", { method: "POST", body: datos });
      imagenes.push(subida.url);
    }

    const cuerpo = JSON.stringify({ nombre, compania, descripcion, calificacion, imagenes });
    const opciones = { method: juego ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: cuerpo };
    const guardado = await api(juego ? `/juegos/${juego.id}` : "/juegos", opciones);

    await actualizarPestanas();
    location.hash = `#/juego/${guardado.id}`;
  } catch (err) {
    mostrarErrores(err.mensajes || [err.message]);
    boton.disabled = false;
    boton.textContent = juego ? "Guardar cambios" : "Crear juego";
  }
}

// ---------- router ----------

async function router() {
  const hash = location.hash || "#/";
  const [ruta, query = ""] = hash.slice(1).split("?");
  marcarPestanaActiva();
  vista.innerHTML = "Cargando…";
  try {
    let m;
    if (ruta === "/" || ruta === "") await vistaInicio(new URLSearchParams(query));
    else if (ruta === "/nuevo") await vistaFormulario();
    else if ((m = ruta.match(/^\/juego\/(\d+)$/))) await vistaJuego(m[1]);
    else if ((m = ruta.match(/^\/editar\/(\d+)$/))) await vistaFormulario(m[1]);
    else vista.innerHTML = `<p>Página no encontrada. <a href="#/">Volver al inicio</a></p>`;
  } catch (err) {
    if (err.status === 404) vista.innerHTML = `<p class="aviso">Ese juego no existe (quizás fue borrado). <a href="#/">Volver al inicio</a></p>`;
    else mostrarErrorGeneral(err);
  }
}

window.addEventListener("hashchange", router);
actualizarPestanas().catch(() => {});
router();
