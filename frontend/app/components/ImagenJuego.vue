<script setup>
// <img> que, si la imagen no carga (URL rota, archivo borrado), muestra un aviso en su lugar.
const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
})

const rota = ref(false)
watch(() => props.src, () => { rota.value = false }) // nueva URL: intentar de nuevo
</script>

<template>
  <img v-if="!rota" :src="src" :alt="alt" @error="rota = true">
  <span v-else class="imagen-rota" role="img" :aria-label="`${alt} (no disponible)`">Imagen no disponible</span>
</template>
