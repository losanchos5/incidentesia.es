import { danos, danosConGuia, type Dano } from './guias.ts'
import { gravedades, type Conteos, type Gravedad } from './registro.ts'

const ordenes = ['antiguas', 'mayor-gravedad', 'menor-gravedad'] as const
/** Orden de la lista de incidentes. Sin valor, del más reciente al más antiguo. */
export type Orden = (typeof ordenes)[number]
export const ordenDe = (valor?: string | null) => ordenes.find((orden) => orden === valor)

export const grupos = ['con-entidad', 'sin-entidad'] as const
/** Casos con entidad implicada o sin entidad identificada: las entidades genéricas. Solo en la lista de incidentes. */
export type Grupo = (typeof grupos)[number]
/** La portada abre en los casos con entidad. */
export const grupoPortada: Grupo = 'con-entidad'

/** Cada combinación de filtros tiene una única URL: /incidentes/2026/gravedad-alta/dano-estafa/sector-salud/reiteradas/con-entidad/?q=chatbot */
export interface Filtros {
  anio?: string
  gravedad?: Gravedad
  dano?: Dano
  /** Clave del sector, como «administracion». */
  sector?: string
  reiteradas?: boolean
  grupo?: Grupo
  q?: string
  orden?: Orden
}
export type Vista = 'incidentes' | 'entidades'

export const clave = (gravedad: Gravedad) => gravedad.toLowerCase().replace(' ', '-')
/** El sector tal como va en la URL: sin tildes, espacios ni mayúsculas. */
export const claveSector = (sector: string) =>
  sector
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const esSector = (valor?: string | null) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor ?? '')
const gravedadDe = (valor?: string | null) => gravedades.find((g) => clave(g) === valor)
const danoDe = (valor?: string | null) => danos.find((d) => d === valor)
const grupoDe = (valor?: string | null) => grupos.find((g) => g === valor)
const esAnio = (valor?: string | null) => /^20\d\d$/.test(valor ?? '')

export function ruta(vista: Vista, { anio, gravedad, dano, sector, reiteradas, grupo, q, orden }: Filtros = {}) {
  const partes = [
    vista,
    anio,
    gravedad && 'gravedad-' + clave(gravedad),
    dano && 'dano-' + dano,
    sector && 'sector-' + sector,
    reiteradas && 'reiteradas',
    vista === 'incidentes' && grupo,
  ]
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (orden) query.set('orden', orden)
  return '/' + partes.filter(Boolean).join('/') + '/' + (query.size ? '?' + query : '')
}

/** Filtros de una URL. Devuelve null si el camino no existe. */
export function leer(camino: string | undefined, query: URLSearchParams): Filtros | null {
  const filtros: Filtros = {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    orden: ordenDe(query.get('orden')),
  }
  for (const parte of camino?.split('/').filter(Boolean) ?? []) {
    const gravedad = parte.startsWith('gravedad-') && gravedadDe(parte.slice(9))
    const dano = parte.startsWith('dano-') && danoDe(parte.slice(5))
    const sector = parte.startsWith('sector-') && parte.slice(7)
    const grupo = grupoDe(parte)
    if (esAnio(parte) && !filtros.anio) filtros.anio = parte
    else if (gravedad && !filtros.gravedad) filtros.gravedad = gravedad
    else if (dano && !filtros.dano) filtros.dano = dano
    else if (sector && esSector(sector) && !filtros.sector) filtros.sector = sector
    else if (parte === 'reiteradas' && !filtros.reiteradas) filtros.reiteradas = true
    else if (grupo && !filtros.grupo) filtros.grupo = grupo
    else return null
  }
  // El formulario envía los filtros como parámetros; la página los redirige a su camino.
  if (esAnio(query.get('anio'))) filtros.anio = query.get('anio')!
  filtros.gravedad = gravedadDe(query.get('gravedad')) ?? filtros.gravedad
  filtros.dano = danoDe(query.get('dano')) ?? filtros.dano
  if (esSector(query.get('sector'))) filtros.sector = query.get('sector')!
  filtros.reiteradas ||= query.has('reiteradas') || undefined
  return filtros
}

export const esCanonica = (url: URL, vista: Vista, filtros: Filtros) => {
  const destino = ruta(vista, filtros)
  const corte = destino.indexOf('?')
  return (
    url.pathname === (corte < 0 ? destino : destino.slice(0, corte)) &&
    !['anio', 'gravedad', 'dano', 'sector', 'reiteradas'].some((campo) => url.searchParams.has(campo)) &&
    url.searchParams.get('q') !== ''
  )
}

/** Recibe la lista del más reciente al más antiguo: con la misma gravedad se conserva ese orden. */
export function ordenar<T extends { fecha: string; gravedad: Gravedad }>(incidentes: T[], orden?: Orden): T[] {
  if (!orden) return incidentes
  if (orden === 'antiguas') return [...incidentes].reverse()
  const sentido = orden === 'mayor-gravedad' ? 1 : -1
  return [...incidentes].sort((a, b) => sentido * (gravedades.indexOf(a.gravedad) - gravedades.indexOf(b.gravedad)))
}

/** Cabecera de la lista de incidentes, la misma en las páginas y en el buscador del navegador. */
export function cabecera(filtros: Filtros) {
  const { orden } = filtros
  const porGravedad = orden === 'mayor-gravedad' || orden === 'menor-gravedad'
  const enlace = (texto: string, clases: string, siguiente: Orden | undefined, etiqueta: string) =>
    `<a class="orden${clases}" href="${ruta('incidentes', { ...filtros, orden: siguiente }).replaceAll('&', '&amp;')}" aria-label="${etiqueta}">${texto} <span class="ic ic-down ic-14" aria-hidden="true"></span></a>`
  const fecha = porGravedad
    ? enlace('Fecha', '', undefined, 'Ordenar por fecha, más recientes primero')
    : orden
      ? enlace('Fecha', ' activo asc', undefined, 'Fecha, más antiguas primero. Cambiar orden')
      : enlace('Fecha', ' activo', 'antiguas', 'Fecha, más recientes primero. Cambiar orden')
  const gravedad = !porGravedad
    ? enlace('Gravedad', '', 'mayor-gravedad', 'Ordenar por gravedad, de mayor a menor')
    : orden === 'menor-gravedad'
      ? enlace('Gravedad', ' activo asc', 'mayor-gravedad', 'Gravedad, de menor a mayor. Cambiar orden')
      : enlace('Gravedad', ' activo', 'menor-gravedad', 'Gravedad, de mayor a menor. Cambiar orden')
  // El botón abre AyudaGravedad.astro, que queda fuera de la lista porque el buscador la reescribe.
  return `<div class="head grid">${fecha}<span>Entidad</span><span class="data">Daño</span><span class="col-gravedad">${gravedad}<button type="button" class="ayuda" popovertarget="ayuda-gravedad" aria-label="Qué significa la gravedad">?</button></span></div>`
}

/** Los nombres de los sectores permiten escribirlos con sus tildes y mayúsculas. */
export function describir(
  { anio, gravedad, dano, sector, reiteradas, grupo }: Filtros,
  vista: Vista,
  sectores: string[],
) {
  return [
    gravedad && 'de gravedad ' + gravedad.toLowerCase(),
    dano && 'por «' + danosConGuia[dano].nombre + '»',
    anio && (gravedad || dano ? 'en ' : 'de ') + anio,
    sector && 'del sector ' + (sectores.find((s) => claveSector(s) === sector) ?? sector),
    reiteradas && (vista === 'entidades' ? 'en más de una ocasión' : 'en entidades con varios casos'),
    vista === 'incidentes' &&
      grupo &&
      (grupo === 'con-entidad' ? 'con entidad implicada' : 'sin entidad identificada'),
  ]
    .filter(Boolean)
    .join(' ')
}

const plural = (n: number, uno: string, varios: string) => n + ' ' + (n === 1 ? uno : varios)

/** Título, cifras y descripción de una lista, iguales en la página, en la respuesta parcial y en el navegador. */
export function textos(
  filtros: Filtros,
  vista: Vista,
  sectores: string[],
  { incidentes, pruebas, entidades }: { incidentes: number; pruebas: number; entidades: number },
) {
  const porEntidad = vista === 'entidades'
  const detalle = describir(filtros, vista, sectores)
  const titulo =
    (porEntidad ? 'Entidades con incidentes' : detalle ? 'Incidentes de IA' : 'Todos los incidentes') +
    (detalle ? ' ' + detalle : porEntidad ? '' : ' de IA') +
    (filtros.q ? ` con «${filtros.q}»` : '')
  // Las pruebas propias del registro no cuentan como incidentes.
  const total =
    plural(incidentes, 'incidente', 'incidentes') +
    (entidades ? ' en ' + plural(entidades, 'entidad', 'entidades') : '') +
    (pruebas ? ', más ' + plural(pruebas, 'prueba propia', 'pruebas propias') : '')
  // Google recorta a 165 caracteres: si no cabe el detalle, la descripción queda en el título y las cifras.
  const completa = `${titulo}: ${total} en España, con ${porEntidad ? 'el número de casos y la fecha del último de cada una' : 'el daño, la fecha y las fuentes de cada caso'}.`
  const descripcion = completa.length <= 165 ? completa : `${titulo}: ${total} en España.`
  return { titulo, total, descripcion }
}

/** Pestañas de la barra del registro, las mismas en las páginas, en la respuesta parcial y en el navegador. */
export function pestanas(vista: Vista, filtros: Filtros, { todos, conEntidad, sinEntidad, entidades }: Conteos) {
  const enlace = (destino: string, activa: boolean, rotulo: string, n: number) =>
    `<a href="${destino.replaceAll('&', '&amp;')}"${activa ? ' aria-current="true"' : ''}>${rotulo} <span>${n}</span></a>`
  const incidentes = (grupo?: Grupo) => ruta('incidentes', { ...filtros, grupo })
  const en = (grupo?: Grupo) => vista === 'incidentes' && filtros.grupo === grupo
  return (
    enlace(incidentes(), en(undefined), 'Todos', todos) +
    enlace(incidentes('con-entidad'), en('con-entidad'), 'Con entidad', conEntidad) +
    // En el móvil el rótulo es «Sin entidad»: global.css oculta .resto.
    enlace(
      incidentes('sin-entidad'),
      en('sin-entidad'),
      '<span>Sin entidad<span class="resto"> identificada</span></span>',
      sinEntidad,
    ) +
    enlace(ruta('entidades', { ...filtros, orden: undefined }), vista === 'entidades', 'Entidades', entidades)
  )
}
