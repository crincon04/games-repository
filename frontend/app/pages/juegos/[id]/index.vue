<script setup>
// Página propia de un juego: todos sus datos e imágenes, con Editar y Borrar.
const route = useRoute()
const { recargar } = useJuegos()

const { data: juego, error } = await useFetch(() => `/api/juegos/${route.params.id}`)

useHead({ title: () => (juego.value ? `${juego.value.nombre} · Catálogo de juegos` : 'Catálogo de juegos') })

// Imagen que se ve en grande; las miniaturas la cambian.
const indice = ref(0)
const imagenActual = computed(() => juego.value?.imagenes[indice.value] ?? null)
watch(() => route.params.id, () => { indice.value = 0 })

const borrando = ref(false)

async function borrar() {
  if (!confirm(`¿Seguro que quieres borrar «${juego.value.nombre}»? Esto no se puede deshacer.`)) return
  borrando.value = true
  try {
    await $fetch(`/api/juegos/${juego.value.id}`, { method: 'DELETE' })
    await recargar() // quita la pestaña
    await navigateTo('/')
  } catch (err) {
    alert('No se pudo borrar: ' + mensajesDeError(err).join(' '))
    borrando.value = false
  }
}
</script>

<template>
  <div>
    <NuxtLink to="/" class="volver">← Volver al catálogo</NuxtLink>

    <div v-if="error?.statusCode === 404" class="vacio">
      <h3>Ese juego no existe</h3>
      <p>Quizás fue borrado.</p>
      <NuxtLink to="/" class="boton boton-primario">Ir al catálogo</NuxtLink>
    </div>
    <p v-else-if="error" class="errores">{{ mensajesDeError(error).join(' ') }}</p>

    <article v-else-if="juego" class="juego">
      <div>
        <div class="visor">
          <a v-if="imagenActual" :href="imagenActual.url" target="_blank" rel="noopener" title="Abrir imagen en otra pestaña">
            <ImagenJuego :src="imagenActual.url" :alt="`Imagen ${indice + 1} de ${juego.nombre}`" />
          </a>
          <PortadaJuego v-else :nombre="juego.nombre" />
        </div>

        <div v-if="juego.imagenes.length > 1" class="miniaturas" role="list">
          <button
            v-for="(img, i) in juego.imagenes"
            :key="img.id"
            type="button"
            class="miniatura"
            :class="{ activa: i === indice }"
            :aria-label="`Ver imagen ${i + 1}`"
            @click="indice = i"
          >
            <ImagenJuego :src="img.url" alt="" />
          </button>
        </div>
      </div>

      <div class="ficha">
        <span class="chip">{{ juego.compania }}</span>
        <h1 style="margin-top:.5rem">{{ juego.nombre }}</h1>

        <div class="calificacion">
          <template v-if="juego.calificacion != null">
            <span class="numero">{{ juego.calificacion }}<small>/10</small></span>
            <span class="puntos" :aria-label="`${juego.calificacion} de 10`">
              <span v-for="n in 10" :key="n" :class="{ lleno: n <= juego.calificacion }" />
            </span>
          </template>
          <span v-else class="sin-nota">Sin calificación</span>
        </div>

        <h3>Descripción</h3>
        <p class="descripcion">{{ juego.descripcion }}</p>

        <p class="sin-nota" style="font-size:.88rem;margin:0">
          {{ juego.imagenes.length === 0 ? 'Sin imágenes' : juego.imagenes.length === 1 ? '1 imagen' : `${juego.imagenes.length} imágenes` }}
        </p>

        <div class="acciones">
          <NuxtLink :to="`/juegos/${juego.id}/editar`" class="boton">Editar</NuxtLink>
          <button type="button" class="boton boton-peligro" :disabled="borrando" @click="borrar">
            {{ borrando ? 'Borrando…' : 'Borrar' }}
          </button>
        </div>
      </div>
    </article>
  </div>
</template>
