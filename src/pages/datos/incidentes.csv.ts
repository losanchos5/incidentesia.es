import { incidentes } from 'virtual:registro-estatico'
import { celda } from '../../data/csv'
import { datosAbiertos } from '../../data/descargas'

export const prerender = true

const columnas = [
  'url',
  'entidad',
  'sector',
  'fecha',
  'tipo',
  'gravedad',
  'resumen',
  'titulo',
  'danos',
  'ambito',
  'supuesto',
  'ocurrido',
  'sistema',
  'dudosa_ia',
  'afectados',
  'fuentes',
  'respaldo',
] as const

const cuerpo =
  '\ufeff' +
  [columnas.map(celda).join(',')]
    .concat(
      incidentes.map((b) => {
        const f = datosAbiertos(b)
        return columnas
          .map((c) => celda(c === 'danos' ? f.danos.join(' ') : c === 'fuentes' ? f.fuentes.map((x) => x.url || x.titulo).join(' ') : f[c]))
          .join(',')
      }),
    )
    .join('\r\n') +
  '\r\n'

export const GET = () => new Response(cuerpo, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
