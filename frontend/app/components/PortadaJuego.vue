<script setup>
// Portada de una tarjeta: la imagen si hay, o la inicial del juego si no hay.
defineProps({
  nombre: { type: String, required: true },
  src: { type: String, default: null },
})
</script>

<template>
  <ImagenJuego v-if="src" :src="src" :alt="`Portada de ${nombre}`" />
  <span v-else class="sin-imagen" :aria-label="`${nombre} (sin imagen)`" role="img">
    <span class="inicial">{{ nombre.trim().charAt(0).toUpperCase() }}</span>
  </span>
</template>
