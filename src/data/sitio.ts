/** Nombre, dominio y contacto del sitio: único sitio donde se escriben. */
export const sitio = {
  nombre: 'incidentesIA.es',
  url: 'https://incidentesia.es',
  correo: 'aviso@incidentesia.es',
  descripcion: 'Registro público de incidentes de inteligencia artificial en España',
  /** Dirección del código fuente, si es público. Con null no se enlaza. */
  repositorio: 'https://github.com/losanchos5/incidentesia.es' as string | null,
}

/** El nombre en tres partes: «IA» necesita su propio espaciado (.ia en global.css). */
export const partesNombre = sitio.nombre.split(/(IA)/)
