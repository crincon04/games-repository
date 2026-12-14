<script setup>
// Página principal: presentación, resumen por compañía y catálogo.
// El filtro va en la URL (/?compania=Nintendo) y se manda a la API,
// que filtra con WHERE en PostgreSQL.
useHead({ title: 'Catálogo de juegos' })

const route = useRoute()
const router = useRouter()

const compania = computed(() => route.query.compania || '')

// useFetch vuelve a pedir la lista cada vez que cambia "compania".
const { data: juegos, error: errorJuegos } = await useFetch('/api/juegos', {
  query: computed(() => (compania.value ? { compania: compania.value } : {})),
})
const { data: resumen } = await useFetch('/api/resumen')

function cambiarFiltro(valor) {
  router.push({ path: '/', query: valor ? { compania: valor } : {} })
}
</script>

<template>
  <div>
    <section class="portada-inicio">
      <div>
        <span class="etiqueta">Colección personal</span>
        <h1>Catálogo de <em>juegos</em></h1>
        <p>
          Registra videojuegos con su compañía, una descripción, una calificación de 1 a 10
          e imágenes subidas desde tu computador o por URL. Cada juego tiene su propia pestaña
          arriba, y aquí abajo ves el resumen por compañía.
        </p>
        <div class="acciones">
          <NuxtLink to="/juegos/nuevo" class="boton boton-primario">+ Agregar juego</NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="resumen?.length" class="seccion">
      <div class="seccion-cabecera">
        <h2>Resumen por compañía</h2>
        <span class="detalle">Haz clic en una compañía para filtrar</span>
      </div>
      <ul class="resumen">
        <li v-for="r in resumen" :key="r.compania">
          <NuxtLink
            class="resumen-item"
            :class="{ activo: r.compania === compania }"
            :to="r.compania === compania ? '/' : { path: '/', query: { compania: r.compania } }"
          >
            <div class="nombre">{{ r.compania }}</div>
            <div class="linea">
              <b>{{ r.total }}</b> {{ r.total === 1 ? 'juego' : 'juegos' }} ·
              promedio <b>{{ formatoPromedio(r.promedio) }}</b>
            </div>
            <div class="barra-promedio" aria-hidden="true">
              <span :style="{ width: `${(r.promedio ?? 0) * 10}%` }" />
            </div>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="seccion">
      <div class="seccion-cabecera">
        <h2>
          Juegos
          <template v-if="compania"> de {{ compania }}</template>
        </h2>
        <div class="filtro">
          <label for="f-compania">Compañía</label>
          <select id="f-compania" :value="compania" @change="cambiarFiltro($event.target.value)">
            <option value="">Todas</option>
            <option v-for="r in resumen" :key="r.compania" :value="r.compania">{{ r.compania }}</option>
          </select>
        </div>
      </div>

      <p v-if="errorJuegos" class="errores">
        No se pudo cargar el catálogo: {{ mensajesDeError(errorJuegos).join(' ') }}
      </p>

      <div v-else-if="!juegos?.length" class="vacio">
        <h3 v-if="compania">No hay juegos de «{{ compania }}»</h3>
        <h3 v-else>Todavía no hay juegos registrados</h3>
        <p>{{ compania ? 'Prueba con otra compañía o agrega uno nuevo.' : 'Agrega el primero para empezar tu catálogo.' }}</p>
        <div class="acciones" style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center">
          <NuxtLink to="/juegos/nuevo" class="boton boton-primario">+ Agregar un juego</NuxtLink>
          <NuxtLink v-if="compania" to="/" class="boton">Ver todos</NuxtLink>
        </div>
      </div>

      <ul v-else class="tarjetas">
        <li v-for="juego in juegos" :key="juego.id">
          <NuxtLink class="tarjeta" :to="`/juegos/${juego.id}`">
            <div class="tarjeta-imagen">
              <PortadaJuego :nombre="juego.nombre" :src="juego.portada" />
              <span
                v-if="juego.calificacion != null"
                class="nota"
                :title="`Calificación ${juego.calificacion} de 10`"
              >{{ juego.calificacion }}</span>
            </div>
            <div class="tarjeta-cuerpo">
              <h3 :title="juego.nombre">{{ juego.nombre }}</h3>
              <span class="chip">{{ juego.compania }}</span>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>
