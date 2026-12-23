import { logos } from 'virtual:logos'
import * as datos from './consultas'
import { cabecera, pestanas, textos, type Filtros, type Vista } from './filtros'
import { iconoDano } from './iconos-dano'
import {
  cifras,
  conteos,
  delGrupo,
  esGenerica,
  fecha,
  gravedades,
  logoInicial,
  miniatura,
  original,
  slug,
  type Distintivos,
  type Entidad,
  type Resumen,
} from './registro'
import type { Dano } from './guias'
import { sinResultados } from './sin-resultados'
import { conMarca } from './textos'

const caracteres: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => caracteres[c])

const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`

const logoHtml = (id: string, nombre: string, i: number, dano?: Dano) => {
  if (dano && esGenerica(id)) return iconoDano(dano, 28)
  if (!logos.includes(id)) return logoInicial(nombre, 28)
  const loading = i < 6 ? 'eager' : 'lazy'
  const src = import.meta.env.PROD ? miniatura(id) : original(id)
  return `<img src="${src}" width="28" height="28" decoding="async" loading="${loading}" fetchpriority="low" alt="">`
}

type Marcas = { revisar?: string | null; tipo?: string; dudosa_ia?: number }

function leyendaHtml(lista: (Distintivos & Marcas)[]) {
  const items: [string, string][] = []
  const hay = (f: (e: Distintivos & Marcas) => unknown) => lista.some(f)
  if (hay((e) => e.revisar)) items.push(['pendiente', 'Pendiente de novedades'])
  if (hay((e) => e.tipo === 'prueba')) items.push(['prueba', 'Prueba propia'])
  if (hay((e) => e.dudosa_ia)) items.push(['dudosa', 'Puede no ser IA'])
  if (hay((e) => e.ibex35)) items.push(['ibex', 'IBEX 35'])
  if (hay((e) => e.publica)) items.push(['publica', 'Sector público'])
  if (hay((e) => e.gran_empresa)) items.push(['factura', 'Factura +1.000 M€'])
  if (hay((e) => e.participacion_publica)) items.push(['participada', 'Participación pública'])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml(entidad: Distintivos & { nombre: string }, marcas: Marcas = {}) {
  const { nombre, ibex35, gran_empresa, publica, participacion_publica } = entidad
  const partes: string[] = []
  const fija = (clase: string, texto: string, icono: string) =>
    partes.push(
      `<span class="icono ${clase}" role="img" aria-label="${texto}">${iconoUse(icono, 17)}</span>`,
    )
  if (marcas.revisar) fija('pendiente', 'Pendiente de novedades', 'pendiente')
  if (marcas.tipo === 'prueba') fija('prueba', 'Prueba propia', 'prueba')
  if (marcas.dudosa_ia) fija('dudosa', 'Puede no ser IA', 'dudosa')
  if (ibex35) {
    if (ibex35 === nombre) fija('ibex-propia', 'IBEX 35', 'ibex')
    else {
      const d = esc(`Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`)
      partes.push(
        `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('ibex', 17)}</span>`,
      )
    }
  }
  if (publica)
    fija(
      publica === 'empresa' ? 'publica-empresa' : 'publica-organismo',
      publica === 'empresa' ? 'Empresa pública' : 'Organismo público',
      'publica',
    )
  if (gran_empresa) fija('factura', 'Factura +1.000 M€', 'factura')
  if (participacion_publica) {
    const d = esc('Participación pública: ' + participacion_publica)
    partes.push(
      `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('participada', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

const gravedadHtml = (nivel: Resumen['gravedad']) =>
  `<span class="risk level${gravedades.indexOf(nivel)}">${nivel}</span>`

/** Respuesta HTML ligera para filtros y búsqueda en vivo (sin Layout, CSS inline ni JSON-LD). */
export async function renderParcial(vista: Vista, filtros: Filtros, url: URL, site: URL) {
  const porEntidad = vista === 'entidades'
  const { grupo, ...sinGrupo } = filtros
  const [todas, sectores] = await Promise.all([datos.filtrar(sinGrupo), datos.sectores()])
  const cuentas = conteos(todas)
  const incidentes = delGrupo(todas, grupo)
  const { ids, ...numeros } = cifras(incidentes)
  const entidades: Entidad[] = porEntidad ? await datos.entidades(ids) : []

  const { titulo, total, descripcion } = textos(filtros, vista, sectores, numeros)
  const noindex = !!filtros.q || !incidentes.length
  const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'
  const canonical = site.origin + path

  let resultados: string
  if (!incidentes.length) {
    const [todas, sinFiltros] = await Promise.all([datos.entidades(), datos.filtrar({ q: filtros.q })])
    resultados = sinResultados(vista, filtros, todas, sinFiltros.length)
  } else if (porEntidad) {
    const filas = entidades
      .map(
        (e, i) =>
          `<a class="row grid" href="/entidad/${e.id}/"><strong>${logoHtml(e.id, e.nombre, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e)}</span></strong><span>${e.incidentes}${e.pruebas ? ` <small>+ ${e.pruebas} de prueba</small>` : ''}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
      )
      .join('')
    resultados = `<div id="entidades">${leyendaHtml(entidades)}<div class="head grid"><span>Entidad</span><span>Incidentes</span><span>Último caso</span></div>${filas}</div>`
  } else {
    const filas = incidentes
      .map(
        (b, i) =>
          `<a class="row grid" href="/incidente/${slug(b)}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.entidad, b.nombre, i, b.danos[0])}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, b)}</span></strong><span class="data">${esc(b.resumen)}</span>${gravedadHtml(b.gravedad)}</a>`,
      )
      .join('')
    resultados = `<div id="incidentes">${leyendaHtml(incidentes)}${cabecera(filtros)}${filas}</div>`
  }

  const head = noindex
    ? `<title>${esc(conMarca(titulo))}</title><meta name="description" content="${esc(descripcion)}"><meta name="robots" content="noindex">`
    : `<title>${esc(conMarca(titulo))}</title><meta name="description" content="${esc(descripcion)}"><link rel="canonical" href="${esc(canonical)}"><meta name="robots" content="max-image-preview:large">`

  const vistas = `<nav id="vistas" aria-label="Vista del registro">${pestanas(vista, filtros, cuentas)}</nav>`

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">${head}</head><body><h1 id="titulo">${esc(titulo)}</h1>${vistas}<div id="resultados">${resultados}</div><p class="sr" aria-live="polite" id="total">${esc(total)}</p></body></html>`

  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
