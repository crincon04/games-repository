<script setup>
// Formulario para crear (sin prop "juego") o editar (con prop "juego") un juego.
// Valida en pantalla antes de enviar; la API vuelve a validar y manda 422 si algo falla.
const props = defineProps({
  juego: { type: Object, default: null },
})

const { recargar } = useJuegos()

const form = reactive({
  nombre: props.juego?.nombre ?? '',
  compania: props.juego?.compania ?? '',
  descripcion: props.juego?.descripcion ?? '',
  calificacion: props.juego?.calificacion ?? '',
})
const inputCalificacion = ref(null)

// Cada fila es una imagen: modo "archivo" (subir) o "url" (pegar enlace).
let siguienteId = 0
function nuevaFila(url = '') {
  return { id: ++siguienteId, modo: url ? 'url' : 'archivo', url, archivo: null, previa: url }
}
const filas = ref((props.juego?.imagenes ?? []).map((img) => nuevaFila(img.url)))

function agregarFila() {
  filas.value.push(nuevaFila())
}
function quitarFila(fila) {
  filas.value = filas.value.filter((f) => f !== fila)
}
function elegirArchivo(fila, evento) {
  fila.archivo = evento.target.files[0] ?? null
  fila.previa = fila.archivo ? URL.createObjectURL(fila.archivo) : ''
}
function previaDe(fila) {
  if (fila.modo === 'url') return fila.url.trim()
  return fila.archivo ? fila.previa : ''
}

// Compañías ya registradas, como sugerencias del campo "Compañía".
const { data: resumen } = useFetch('/api/resumen')

const errores = ref([])
const guardando = ref(false)
const cajaErrores = ref(null)

// Después del primer intento de envío, marca en rojo los campos obligatorios vacíos.
const intentado = ref(false)
const vacio = computed(() => ({
  nombre: intentado.value && !form.nombre.trim(),
  compania: intentado.value && !form.compania.trim(),
  descripcion: intentado.value && !form.descripcion.trim(),
}))

async function mostrarErrores(lista) {
  errores.value = lista
  if (lista.length) {
    await nextTick()
    cajaErrores.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

function urlValida(texto) {
  if (texto.startsWith('/uploads/')) return true // imagen subida antes a este backend
  try {
    const u = new URL(texto)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

function validar() {
  const lista = []
  if (!form.nombre.trim()) lista.push('Falta el nombre del juego.')
  if (!form.compania.trim()) lista.push('Falta la compañía.')
  if (!form.descripcion.trim()) lista.push('Falta la descripción general.')

  const califTexto = String(form.calificacion ?? '').trim()
  if (califTexto !== '' || inputCalificacion.value?.validity.badInput) {
    const n = Number(califTexto)
    if (!Number.isInteger(n) || n < 1 || n > 10) lista.push('La calificación debe ser un número entero de 1 a 10.')
  }

  filas.value.forEach((fila, i) => {
    if (fila.modo === 'archivo') {
      if (!fila.archivo) lista.push(`Imagen ${i + 1}: elige un archivo o quita la fila.`)
      else if (!fila.archivo.type.startsWith('image/')) lista.push(`Imagen ${i + 1}: el archivo no es una imagen.`)
    } else {
      const url = fila.url.trim()
      if (!url) lista.push(`Imagen ${i + 1}: pega una URL o quita la fila.`)
      else if (!urlValida(url)) lista.push(`Imagen ${i + 1}: la URL no es válida (debe empezar con http:// o https://).`)
    }
  })
  return lista
}

async function enviar() {
  intentado.value = true
  await mostrarErrores(validar())
  if (errores.value.length) return

  guardando.value = true
  try {
    // 1) Sube los archivos; la API devuelve la URL (/uploads/...) de cada uno.
    const imagenes = []
    for (const fila of filas.value) {
      if (fila.modo === 'url') {
        imagenes.push(fila.url.trim())
      } else {
        const datos = new FormData()
        datos.append('archivo', fila.archivo)
        const subida = await $fetch('/api/imagenes', { method: 'POST', body: datos })
        imagenes.push(subida.url)
      }
    }

    // 2) Crea (POST) o actualiza (PUT) el juego con todas las URLs.
    const califTexto = String(form.calificacion ?? '').trim()
    const cuerpo = {
      nombre: form.nombre.trim(),
      compania: form.compania.trim(),
      descripcion: form.descripcion.trim(),
      calificacion: califTexto === '' ? null : Number(califTexto),
      imagenes,
    }
    const guardado = props.juego
      ? await $fetch(`/api/juegos/${props.juego.id}`, { method: 'PUT', body: cuerpo })
      : await $fetch('/api/juegos', { method: 'POST', body: cuerpo })

    await recargar() // actualiza las pestañas
    await navigateTo(`/juegos/${guardado.id}`)
  } catch (err) {
    await mostrarErrores(mensajesDeError(err))
    guardando.value = false
  }
}
</script>

<template>
  <div class="formulario">
    <NuxtLink :to="juego ? `/juegos/${juego.id}` : '/'" class="volver">← {{ juego ? 'Volver al juego' : 'Volver al catálogo' }}</NuxtLink>
    <h1>{{ juego ? `Editar «${juego.nombre}»` : 'Nuevo juego' }}</h1>
    <p>
      {{ juego ? 'Cambia lo que necesites y guarda.' : 'Completa los datos del juego. Los campos con * son obligatorios.' }}
    </p>

    <div v-if="errores.length" ref="cajaErrores" class="errores" role="alert">
      <strong>No se pudo guardar:</strong>
      <ul>
        <li v-for="e in errores" :key="e">{{ e }}</li>
      </ul>
    </div>

    <form novalidate @submit.prevent="enviar">
      <section class="panel">
        <h2>Datos del juego</h2>

        <div class="campo" :class="{ 'con-error': vacio.nombre }">
          <label for="nombre">Nombre del juego <span class="obligatorio">*</span></label>
          <input id="nombre" v-model="form.nombre" type="text" placeholder="Ej.: The Legend of Zelda" autocomplete="off">
        </div>

        <div class="dos-columnas campo">
          <div :class="{ 'con-error': vacio.compania }">
            <label for="compania">Compañía <span class="obligatorio">*</span></label>
            <input id="compania" v-model="form.compania" type="text" list="lista-companias" placeholder="Ej.: Nintendo" autocomplete="off">
            <datalist id="lista-companias">
              <option v-for="r in resumen" :key="r.compania" :value="r.compania" />
            </datalist>
          </div>
          <div>
            <label for="calificacion">Calificación <span class="opcional">(1 a 10)</span></label>
            <input
              id="calificacion"
              ref="inputCalificacion"
              v-model="form.calificacion"
              type="number"
              min="1"
              max="10"
              step="1"
              placeholder="Opcional"
            >
          </div>
        </div>

        <div class="campo" :class="{ 'con-error': vacio.descripcion }">
          <label for="descripcion">Descripción general <span class="obligatorio">*</span></label>
          <textarea id="descripcion" v-model="form.descripcion" placeholder="¿De qué trata el juego?" />
        </div>
      </section>

      <section class="panel">
        <h2>Imágenes <span class="opcional">(opcionales)</span></h2>
        <p class="ayuda">La primera imagen es la portada. Cada una puede ser un archivo de tu computador o una URL.</p>

        <div v-for="(fila, i) in filas" :key="fila.id" class="fila-imagen">
          <div class="controles">
            <div class="arriba">
              <div class="segmentado" role="radiogroup" :aria-label="`Origen de la imagen ${i + 1}`">
                <label><input v-model="fila.modo" type="radio" value="archivo"><span>Subir archivo</span></label>
                <label><input v-model="fila.modo" type="radio" value="url"><span>Pegar URL</span></label>
              </div>
              <button type="button" class="boton boton-fantasma boton-chico" @click="quitarFila(fila)">Quitar</button>
            </div>

            <input v-if="fila.modo === 'archivo'" type="file" accept="image/*" :aria-label="`Archivo de la imagen ${i + 1}`" @change="elegirArchivo(fila, $event)">
            <input v-else v-model="fila.url" type="url" placeholder="https://…" :aria-label="`URL de la imagen ${i + 1}`">
          </div>

          <div class="previa">
            <ImagenJuego v-if="previaDe(fila)" :src="previaDe(fila)" alt="Vista previa" />
            <span v-else class="vacia">{{ i === 0 ? 'Portada' : 'Vista previa' }}</span>
          </div>
        </div>

        <button type="button" class="agregar-imagen" @click="agregarFila">+ Agregar imagen</button>
      </section>

      <div class="pie-formulario">
        <small>* obligatorio</small>
        <div class="acciones">
          <NuxtLink :to="juego ? `/juegos/${juego.id}` : '/'" class="boton boton-fantasma">Cancelar</NuxtLink>
          <button type="submit" class="boton boton-primario" :disabled="guardando">
            {{ guardando ? 'Guardando…' : juego ? 'Guardar cambios' : 'Crear juego' }}
          </button>
        </div>
      </div>
    </form>
  </div>
</template>
