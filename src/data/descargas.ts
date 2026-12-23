import { sitio } from './sitio.ts'
import type { Incidente, Sancion } from './registro.ts'

type Ficha = Incidente & {
  slug: string
  sector: string
  ocurrido: string | null
  sistema: string | null
  supuesto: string | null
  ambito: string
  sancion: Sancion | null
  cambios: [dia: string, nota: string][]
}

export const licencia = { nombre: 'MIT', url: 'https://opensource.org/license/mit' }

/** Una ficha tal como se publica en los datos abiertos: sin el correo de protección de datos. */
export const datosAbiertos = (b: Ficha) => ({
  url: `${sitio.url}/incidente/${b.slug}/`,
  entidad: b.nombre,
  sector: b.sector,
  fecha: b.fecha,
  tipo: b.tipo,
  gravedad: b.gravedad,
  respaldo: b.respaldo,
  resumen: b.resumen,
  titulo: b.titulo,
  danos: b.danos,
  ambito: b.ambito,
  supuesto: b.supuesto,
  ocurrido: b.ocurrido,
  sistema: b.sistema,
  dudosa_ia: b.dudosa_ia,
  hechos: b.hechos,
  afectados: b.afectados,
  respuesta: b.respuesta,
  consejo: b.consejo,
  revision: b.revision,
  sancion: b.sancion,
  fuentes: b.fuentes.map(([titulo, url]) => ({ titulo, url: url || null })),
  cambios: b.cambios.map(([dia, nota]) => ({ dia, nota })),
})
