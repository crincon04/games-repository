// Convierte un error de la API en mensajes legibles en español.
// FastAPI responde 422 con { detail: [ { loc: ['body', 'campo'], type, msg }, ... ] }
// y 404 con { detail: 'texto' }.

const NOMBRES_CAMPO = {
  nombre: 'Nombre del juego',
  compania: 'Compañía',
  descripcion: 'Descripción general',
  calificacion: 'Calificación',
  imagenes: 'Imágenes',
}

export function mensajesDeError(err) {
  const detalle = err?.data?.detail
  if (!detalle) return [err?.message || 'Error desconocido del servidor']
  if (typeof detalle === 'string') return [detalle]

  return detalle.map((e) => {
    const campo = e.loc?.[1]
    const nombre = NOMBRES_CAMPO[campo] || campo || 'Dato'
    if (e.type === 'missing' || e.type === 'string_too_short') return `${nombre}: es obligatorio.`
    if (campo === 'calificacion') return `${nombre}: debe ser un número entero de 1 a 10.`
    return `${nombre}: ${e.msg.replace(/^Value error, /, '')}`
  })
}

// "8.5" -> "8,5" (promedio con coma decimal)
export function formatoPromedio(n) {
  if (n == null) return 'sin calificación'
  return n.toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}
