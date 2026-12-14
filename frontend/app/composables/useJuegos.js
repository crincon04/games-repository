// Lista de juegos para las pestañas de la barra de navegación.
// useState la comparte entre todas las páginas: cuando el formulario crea
// o borra un juego llama a recargar() y la barra se actualiza sola.
export function useJuegos() {
  const juegos = useState('pestanas-juegos', () => [])

  async function recargar() {
    juegos.value = await $fetch('/api/juegos')
  }

  return { juegos, recargar }
}
