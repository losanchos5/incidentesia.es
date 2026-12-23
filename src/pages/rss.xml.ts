import type { APIRoute } from 'astro'
import { incidentes } from 'virtual:registro-estatico'
import { fecha } from '../data/registro'
import { sitio } from '../data/sitio'

export const prerender = true

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapar = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])
const rfc822 = (iso: string) => new Date(iso + 'T00:00:00Z').toUTCString()

export const GET: APIRoute = ({ site }) => {
  const items = incidentes
    .toSorted((a, b) => (a.revision < b.revision ? 1 : a.revision > b.revision ? -1 : 0))
    .slice(0, 20)
  const actualizado = items[0]?.revision ?? ''
  const origin = site!.origin
  const home = origin + '/'
  const rssUrl = origin + '/rss.xml'
  const xmlItems = items.map((b) => {
    // pubDate es la última revisión: el texto aclara de cuándo es la publicación y si está pendiente de novedades.
    const contexto = `${b.tipo === 'prueba' ? 'Prueba propia publicada' : 'Publicado'} el ${fecha(b.fecha)}.${b.revisar ? ' Pendiente de novedades.' : ''}`
    const ficha = `${origin}/incidente/${b.slug}/`
    // Si la última revisión añadió un cambio, la entrada es una novedad con su propio guid para que los lectores la muestren como nueva.
    const [dia, nota] = b.cambios.at(-1) ?? []
    const novedad = dia === b.revision
    const link = novedad ? `${ficha}#cambio-${dia}` : ficha
    const titulo = escapar(novedad ? `Actualización: ${b.titulo}` : b.titulo)
    const descripcion = escapar(`${novedad ? nota + ' ' : ''}${b.nombre} · gravedad ${b.gravedad.toLowerCase()}. ${b.resumen}`)
    return `    <item>
      <title>${titulo}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(b.revision)}</pubDate>
      <category>${escapar(b.sector)}</category>
      <category>Gravedad ${b.gravedad.toLowerCase()}</category>
      <description>${descripcion}. ${contexto}</description>
    </item>`
  })
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>${escapar(sitio.nombre)} · Registro de incidentes de IA</title>\n` +
    `    <link>${home}</link>\n` +
    `    <description>Últimos incidentes de inteligencia artificial documentados en España, ordenados por la última revisión editorial.</description>\n` +
    `    <language>es-ES</language>\n` +
    `    <atom:link href="${rssUrl}" rel="self" type="application/rss+xml" />\n` +
    (actualizado ? `    <lastBuildDate>${rfc822(actualizado)}</lastBuildDate>\n` : '') +
    xmlItems.join('\n') +
    `\n  </channel>\n</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
