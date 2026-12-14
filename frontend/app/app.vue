<script setup>
// Barra superior: marca, Inicio, Nuevo juego y una pestaña por cada juego.
const route = useRoute()
const { juegos, recargar } = useJuegos()

onMounted(recargar)

// La pestaña de un juego queda marcada en su página y en su formulario de edición.
function esActiva(id) {
  return String(route.params.id) === String(id)
}
</script>

<template>
  <header class="barra">
    <div class="contenedor">
      <NuxtLink to="/" class="marca">
        Catálogo de <em>juegos</em>
      </NuxtLink>

      <nav class="pestanas" aria-label="Juegos">
        <NuxtLink to="/" exact-active-class="activa">Inicio</NuxtLink>
        <NuxtLink to="/juegos/nuevo" exact-active-class="activa">+ Nuevo</NuxtLink>
        <span v-if="juegos.length" class="separador" aria-hidden="true" />
        <NuxtLink
          v-for="juego in juegos"
          :key="juego.id"
          :to="`/juegos/${juego.id}`"
          :class="{ activa: esActiva(juego.id) }"
          :title="juego.nombre"
        >
          {{ juego.nombre }}
        </NuxtLink>
      </nav>
    </div>
  </header>

  <main class="contenedor">
    <NuxtPage />
  </main>
</template>
