<script setup>
// Editar: carga el juego y se lo pasa al mismo formulario de "nuevo".
const route = useRoute()
const { data: juego, error } = await useFetch(() => `/api/juegos/${route.params.id}`)

useHead({ title: () => (juego.value ? `Editar ${juego.value.nombre} · Catálogo de juegos` : 'Catálogo de juegos') })
</script>

<template>
  <div>
    <div v-if="error?.statusCode === 404" class="vacio">
      <h3>Ese juego no existe</h3>
      <p>Quizás fue borrado.</p>
      <NuxtLink to="/" class="boton boton-primario">Ir al catálogo</NuxtLink>
    </div>
    <p v-else-if="error" class="errores">{{ mensajesDeError(error).join(' ') }}</p>
    <FormularioJuego v-else-if="juego" :juego="juego" />
  </div>
</template>
