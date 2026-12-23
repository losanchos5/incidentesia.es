import type { APIRoute } from 'astro'
import { incidentes } from 'virtual:registro-estatico'
import { claveSector, grupos, ruta } from '../data/filtros'
import { danos, danosConGuia } from '../data/guias'
import { delGrupo, esGenerica, esPrueba } from '../data/registro'
import { revisionGuias } from '../data/guias-textos'

export const prerender = true

export const GET: APIRoute = ({ site }) => {
  const reciente = (filas: typeof incidentes) => {
    let max = ''
    for (const b of filas) if (b.revision > max) max = b.revision
    return max
  }
  const porEntidad = Map.groupBy(incidentes, (b) => b.entidad)
  const porAnio = Map.groupBy(incidentes, (b) => b.fecha.slice(0, 4))
  const porGravedad = Map.groupBy(incidentes, (b) => b.gravedad)
  const porDano = Map.groupBy(
    incidentes.flatMap((b) => b.danos.map((dano) => ({ ...b, dano }))),
    (b) => b.dano,
  )
  const porSector = Map.groupBy(incidentes, (b) => claveSector(b.sector))
  // Las listas de entidades solo cuentan las que no son genéricas y tienen algún incidente.
  const conEntidades = (filas: typeof incidentes) =>
    filas.some((b) => !esGenerica(b.entidad) && !esPrueba(b))
  const fechas = <C extends string>(grupos: Map<C, typeof incidentes>, vista: string) =>
    [...grupos]
      .filter(([, filas]) => vista === 'incidentes' || conEntidades(filas))
      .map(([clave, filas]) => [clave, reciente(filas)] as const)
  const ultima = reciente(incidentes)
  const paths: [string, string?][] = [
    ['/', ultima],
    ...['/avisar/', '/criterios/', '/manifiesto/', '/mis-entidades/', '/pruebas/', '/denunciar/', '/calendario/'].map(
      (path): [string] => [path],
    ),
    ...['/estadisticas/', '/sistemas/', '/sanciones/'].map((path): [string, string] => [path, ultima]),
    ...['/guias/', ...danos.map((dano) => danosConGuia[dano].ruta)].map((path): [string, string] => [
      path,
      revisionGuias,
    ]),
    ...(['incidentes', 'entidades'] as const).flatMap((vista): [string, string][] => [
      ...(vista === 'incidentes' || conEntidades(incidentes) ? [[ruta(vista), ultima] as [string, string]] : []),
      ...fechas(porAnio, vista).map(([anio, fecha]): [string, string] => [ruta(vista, { anio }), fecha]),
      ...fechas(porGravedad, vista).map(([gravedad, fecha]): [string, string] => [
        ruta(vista, { gravedad: gravedad as (typeof incidentes)[number]['gravedad'] }),
        fecha,
      ]),
      ...fechas(porDano, vista).map(([dano, fecha]): [string, string] => [ruta(vista, { dano }), fecha]),
      ...fechas(porSector, vista).map(([sector, fecha]): [string, string] => [ruta(vista, { sector }), fecha]),
      // Los grupos solo existen en la lista de incidentes.
      ...(vista === 'incidentes' ? grupos : []).map((grupo): [string, string] => [
        ruta(vista, { grupo }),
        reciente(delGrupo(incidentes, grupo)),
      ]),
    ]),
    ...[...porEntidad].map(([id, filas]): [string, string] => [`/entidad/${id}/`, reciente(filas)]),
    ...incidentes.map((b): [string, string] => [`/incidente/${b.slug}/`, b.revision]),
  ]
  const origin = site!.origin
  const urls = paths.map(
    ([path, fecha]) =>
      `<url><loc>${origin}${path}</loc>${fecha ? `<lastmod>${fecha}</lastmod>` : ''}</url>`,
  )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
