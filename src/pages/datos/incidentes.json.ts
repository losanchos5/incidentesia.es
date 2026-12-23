import { incidentes } from 'virtual:registro-estatico'
import { datosAbiertos, licencia } from '../../data/descargas'

export const prerender = true

const cuerpo = JSON.stringify({ licencia, incidentes: incidentes.map((b) => datosAbiertos(b)) }, null, 1)

export const GET = () =>
  new Response(cuerpo, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
