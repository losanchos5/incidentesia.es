import type { RegistroCliente } from 'virtual:registro-estatico'
import {
  cabecera,
  clave,
  claveSector,
  grupoPortada,
  leer,
  ordenar,
  pestanas,
  ruta,
  textos,
  type Filtros,
  type Orden,
  type Vista,
} from './data/filtros'
import { danos, danosConGuia, type Dano } from './data/guias'
import { iconoDano } from './data/iconos-dano'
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
  reiteradas as reiteradasDe,
  type Distintivos,
  type Gravedad,
} from './data/registro'
import { contiene, normalizar, palabras } from './data/busqueda'
import { sinResultados } from './data/sin-resultados'
import { sitio } from './data/sitio'

const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const dano = campo<HTMLSelectElement>('dano')
const sector = campo<HTMLSelectElement>('sector')
const reiteradas = campo<HTMLInputElement>('repite')

const entidadesHtml: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidadesHtml[c])
const marca = ' · ' + sitio.nombre
const conMarca = (titulo: string) => ((titulo + marca).length <= 65 ? titulo + marca : titulo)
const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`
const logoHtml = (id: string, nombre: string, logo: boolean, i: number, dano?: Dano) =>
  dano && esGenerica(id)
    ? iconoDano(dano, 28)
    : logo
      ? `<img src="${import.meta.env.PROD ? miniatura(id) : original(id)}" width="28" height="28" decoding="async" loading="${i < 6 ? 'eager' : 'lazy'}" fetchpriority="low" alt="">`
      : logoInicial(nombre, 28)

interface EntidadLocal extends Distintivos {
  id: string
  nombre: string
  logo: boolean
  incidentes: number
  pruebas: number
  ultima: string
}

interface IncidenteLocal extends Distintivos {
  entidad: string
  nombre: string
  logo: boolean
  fecha: string
  gravedad: Gravedad
  gravedadIdx: number
  danos: Dano[]
  prueba: boolean
  dudosa: boolean
  /** Clave del sector, como en la URL. */
  sector: string
  resumen: string
  revisar: boolean
  texto: string
}

interface DatosLocales {
  incidentes: IncidenteLocal[]
  entidadesOrdenadas: EntidadLocal[]
  repetidas: Set<string>
  sectores: string[]
}

/** Lo que miran cifras() y reiteradas(), las mismas que usa el servidor. */
const comoCaso = (b: IncidenteLocal) => ({ entidad: b.entidad, tipo: b.prueba ? ('prueba' as const) : ('incidente' as const) })

let promesaDatos: Promise<DatosLocales | null> | undefined

// Carga del índice estático (/datos/registro.json, 0 invocaciones de Worker) en paralelo al módulo.
function cargarDatos(): Promise<DatosLocales | null> {
  if (!promesaDatos) {
    promesaDatos = fetch(`/datos/registro.json?v=${import.meta.env.INCIDENTES_BUILD}`)
      .then((res) => (res.ok ? (res.json() as Promise<RegistroCliente>) : null))
      .then((raw) => {
        if (!raw) return null
        const conteo = new Int32Array(raw.e.length)
        const pruebas = new Int32Array(raw.e.length)
        const ultima = new Array<string>(raw.e.length).fill('')
        const clavesSector = raw.e.map((e) => claveSector(e[6]))
        const letraDano = new Map<string, Dano>(danos.map((d) => [danosConGuia[d].letra, d]))
        const incidentes: IncidenteLocal[] = new Array(raw.b.length)
        for (let i = 0; i < raw.b.length; i++) {
          const [ei, fechaIso, gravedadIdx, resumen, extraNorm, revisar, letras, marcas] = raw.b[i]
          const [id, nombre, ibex35, gran_empresa, publica, participacion_publica, , logo] = raw.e[ei]
          if (marcas & 1) pruebas[ei]++
          else conteo[ei]++
          if (!ultima[ei]) ultima[ei] = fechaIso
          incidentes[i] = {
            entidad: id,
            nombre,
            logo: !!logo,
            ibex35,
            gran_empresa,
            publica,
            participacion_publica,
            fecha: fechaIso,
            gravedad: gravedades[gravedadIdx],
            gravedadIdx,
            danos: [...letras].map((l) => letraDano.get(l)!),
            prueba: !!(marcas & 1),
            dudosa: !!(marcas & 2),
            sector: clavesSector[ei],
            resumen,
            revisar: !!revisar,
            texto: `${normalizar(`${nombre} ${id} ${resumen}`)} ${extraNorm}`,
          }
        }
        // Las entidades genéricas no cuentan como entidades ni como reiteradas.
        const repetidas = reiteradasDe(incidentes.map(comoCaso))
        const entidadesOrdenadas: EntidadLocal[] = []
        const alfabetico = new Intl.Collator('es').compare
        for (let i = 0; i < raw.e.length; i++) {
          const [id, nombre, ibex35, gran_empresa, publica, participacion_publica, , logo] = raw.e[i]
          if ((!conteo[i] && !pruebas[i]) || esGenerica(id)) continue
          entidadesOrdenadas.push({
            id,
            nombre,
            logo: !!logo,
            ibex35,
            gran_empresa,
            publica,
            participacion_publica,
            incidentes: conteo[i],
            pruebas: pruebas[i],
            ultima: ultima[i],
          })
        }
        entidadesOrdenadas.sort((a, b) => alfabetico(a.nombre, b.nombre))
        return { incidentes, entidadesOrdenadas, repetidas, sectores: [...new Set(raw.e.map((e) => e[6]))] }
      })
      .catch(() => {
        promesaDatos = undefined
        return null
      })
  }
  return promesaDatos
}

// Empieza a descargar el JSON en cuanto se importa este módulo.
void cargarDatos()

type Marcas = { revisar?: boolean; prueba?: boolean; dudosa?: boolean }

function leyendaHtml(lista: (Distintivos & Marcas)[]) {
  const items: [string, string][] = []
  const hay = (f: (e: Distintivos & Marcas) => unknown) => lista.some(f)
  if (hay((e) => e.revisar)) items.push(['pendiente', 'Pendiente de novedades'])
  if (hay((e) => e.prueba)) items.push(['prueba', 'Prueba propia'])
  if (hay((e) => e.dudosa)) items.push(['dudosa', 'Puede no ser IA'])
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
  if (marcas.prueba) fija('prueba', 'Prueba propia', 'prueba')
  if (marcas.dudosa) fija('dudosa', 'Puede no ser IA', 'dudosa')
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

// La acción del formulario lleva la vista y el grupo: /incidentes/con-entidad/.
const caminoAccion = () => new URL(buscador.action).pathname.split('/').filter(Boolean)
// En el móvil las pestañas se deslizan: la activa se centra en su barra, sin mover la página.
const verActiva = () => {
  const barra = document.getElementById('vistas')!
  const activa = barra.querySelector<HTMLElement>('[aria-current]')
  if (activa)
    barra.scrollLeft +=
      activa.getBoundingClientRect().left -
      barra.getBoundingClientRect().left -
      (barra.clientWidth - activa.offsetWidth) / 2
}

const vistaActual = (): Vista => (caminoAccion()[0] as Vista) || 'incidentes'

function fijarOrden(orden?: Orden) {
  let hidden = buscador.querySelector<HTMLInputElement>('input[name="orden"]')
  if (orden) {
    if (!hidden) {
      hidden = document.createElement('input')
      hidden.type = 'hidden'
      hidden.name = 'orden'
      buscador.prepend(hidden)
    }
    hidden.value = orden
  } else hidden?.remove()
}

function filtrosFormulario(): Filtros {
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return leer(caminoAccion().slice(1).join('/'), new URLSearchParams(campos))!
}

function renderLocal(datos: DatosLocales, vista: Vista, filtros: Filtros) {
  const porEntidad = vista === 'entidades'
  const buscadas = palabras(filtros.q)
  // Todos los filtros menos el grupo: de esta lista salen los contadores de las pestañas.
  let todas: IncidenteLocal[] = []
  for (const b of datos.incidentes) {
    if (filtros.anio && !b.fecha.startsWith(filtros.anio)) continue
    if (filtros.gravedad && b.gravedad !== filtros.gravedad) continue
    if (filtros.dano && !b.danos.includes(filtros.dano)) continue
    if (filtros.sector && b.sector !== filtros.sector) continue
    if (filtros.reiteradas && !datos.repetidas.has(b.entidad)) continue
    if (!contiene(b.texto, buscadas)) continue
    todas.push(b)
  }
  todas = ordenar(todas, filtros.orden)
  const filtradas = delGrupo(todas, porEntidad ? undefined : filtros.grupo)
  const { ids, ...numeros } = cifras(filtradas.map(comoCaso))
  const entidades = porEntidad ? datos.entidadesOrdenadas.filter((e) => ids.has(e.id)) : []

  const { titulo, total, descripcion } = textos(filtros, vista, datos.sectores, numeros)
  const noindex = !!filtros.q || !filtradas.length
  const url = ruta(vista, filtros)
  const path = url.split('?')[0]
  const canonical = location.origin + path

  let resultadosHtml: string
  if (!filtradas.length) {
    const sinFiltros = datos.incidentes.filter((b) => contiene(b.texto, buscadas)).length
    resultadosHtml = sinResultados(vista, filtros, datos.entidadesOrdenadas, sinFiltros)
  } else if (porEntidad) {
    const filas = entidades
      .map(
        (e, i) =>
          `<a class="row grid" href="/entidad/${e.id}/"><strong>${logoHtml(e.id, e.nombre, e.logo, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e)}</span></strong><span>${e.incidentes}${e.pruebas ? ` <small>+ ${e.pruebas} de prueba</small>` : ''}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
      )
      .join('')
    resultadosHtml = `<div id="entidades">${leyendaHtml(entidades)}<div class="head grid"><span>Entidad</span><span>Incidentes</span><span>Último caso</span></div>${filas}</div>`
  } else {
    const filas = filtradas
      .map(
        (b, i) =>
          `<a class="row grid" href="/incidente/${b.entidad}-${b.fecha}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.entidad, b.nombre, b.logo, i, b.danos[0])}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, b)}</span></strong><span class="data">${esc(b.resumen)}</span><span class="risk level${b.gravedadIdx}">${b.gravedad}</span></a>`,
      )
      .join('')
    resultadosHtml = `<div id="incidentes">${leyendaHtml(filtradas)}${cabecera(filtros)}${filas}</div>`
  }

  const vistasHtml = pestanas(vista, filtros, conteos(todas.map(comoCaso)))

  return { titulo, total, descripcion, noindex, canonical, resultadosHtml, vistasHtml }
}

function aplicarSeo(descripcion: string, noindex: boolean, canonical: string) {
  const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"]'
  document.head.querySelectorAll(seo).forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  const desc = document.createElement('meta')
  desc.name = 'description'
  desc.content = descripcion
  frag.append(desc)
  if (noindex) {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    frag.append(robots)
  } else {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'max-image-preview:large'
    frag.append(link, robots)
  }
  document.head.append(frag)
}

let peticionId = 0
let actual = location.pathname + location.search

// En la portada, la búsqueda sustituye los últimos incidentes. Se guardan para reponerlas al borrarla.
const guardarPortada = () => {
  const guardados = ['vistas', 'resultados'].map((id) => {
    const el = document.getElementById(id)!
    return [el, [...el.childNodes]] as const
  })
  const titulo = document.title
  const url = actual
  return {
    url,
    reponer() {
      for (const [el, nodos] of guardados) el.replaceChildren(...nodos)
      verActiva()
      document.getElementById('total')!.textContent = ''
      buscador.action = ruta('incidentes', { grupo: grupoPortada })
      document.title = titulo
      document.querySelector<HTMLElement>('.todas')!.hidden = false
      actual = url
    },
  }
}
const portada = location.pathname === '/' ? guardarPortada() : undefined

export async function actualizar(
  escribiendo = false,
  historial = false,
  objetivo?: { vista: Vista; filtros: Filtros },
) {
  const vista = objetivo?.vista ?? vistaActual()
  const filtros = objetivo?.filtros ?? filtrosFormulario()
  let url = historial ? location.pathname + location.search : ruta(vista, filtros)
  // Sin texto ni filtros vuelve la portada, con su pestaña: escribir la había quitado de la acción.
  const inicial = ruta('incidentes', { grupo: grupoPortada })
  if (portada && (url === ruta('incidentes') || url === inicial)) {
    url = portada.url
    buscador.action = inicial
  }
  const turno = ++peticionId
  if (!historial && url === actual) return
  if (url === portada?.url) {
    portada.reponer()
    history.replaceState(null, '', url)
    return
  }

  const datos = await cargarDatos()
  if (turno !== peticionId) return
  if (!datos) {
    location.assign(url)
    return
  }

  const vistaFinal = historial ? (location.pathname.split('/')[1] as Vista) || vista : vista
  const filtrosFinal = historial
    ? (leer(
        location.pathname.split('/').filter(Boolean).slice(1).join('/'),
        new URLSearchParams(location.search),
      ) ?? filtros)
    : filtros
  const { titulo, total, descripcion, noindex, canonical, resultadosHtml, vistasHtml } = renderLocal(
    datos,
    vistaFinal,
    filtrosFinal,
  )
  const cambiar = () => {
    const h1 = document.getElementById('titulo')
    if (h1) h1.textContent = titulo
    document.getElementById('vistas')!.innerHTML = vistasHtml
    document.getElementById('resultados')!.innerHTML = resultadosHtml
    verActiva()
  }
  // Con el cajón de filtros abierto no hay fundido: la cabecera, con nombre propio en la transición,
  // se pintaría un instante por encima del cajón.
  const fundido =
    !escribiendo &&
    !panel.classList.contains('abierto') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (fundido && document.startViewTransition)
    await document.startViewTransition(cambiar).updateCallbackDone
  else cambiar()
  if (portada) {
    document.querySelector<HTMLElement>('.todas')!.hidden = true
    // La lista cambia de alto y debajo hay más secciones: si ya se había bajado, vuelve a su principio.
    const registro = document.getElementById('registro')!
    if (registro.getBoundingClientRect().top < 0) registro.scrollIntoView()
  }
  document.getElementById('total')!.textContent = total
  document.title = conMarca(titulo)
  if (!escribiendo) aplicarSeo(descripcion, noindex, canonical)
  buscador.action = ruta(vistaFinal, { grupo: filtrosFinal.grupo })
  fijarOrden(vistaFinal === 'incidentes' ? filtrosFinal.orden : undefined)
  filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || reiteradas.checked)
  if (actual !== url) {
    actual = url
    // La primera búsqueda desde la portada deja una entrada para poder volver a ella.
    const sustituir = escribiendo && location.pathname !== '/'
    if (!historial) history[sustituir ? 'replaceState' : 'pushState'](null, '', actual)
  }
}

export function navegarEnlace(href: string) {
  const destino = new URL(href)
  const partes = destino.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  if (vista !== 'incidentes' && vista !== 'entidades') return location.assign(href)
  const estado = leer(partes.slice(1).join('/'), destino.searchParams)
  if (!estado) return location.assign(href)
  void actualizar(false, false, { vista, filtros: estado })
}

export function alVolver() {
  if (actual === location.pathname + location.search) return
  if (portada && location.pathname === '/') {
    peticionId++
    buscar.value = ''
    portada.reponer()
    return
  }
  const partes = location.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  const estado = leer(partes.slice(1).join('/'), new URLSearchParams(location.search))
  if ((vista !== 'incidentes' && vista !== 'entidades') || !estado) return location.reload()
  buscador.action = ruta(vista, { grupo: estado.grupo })
  buscar.value = estado.q ?? ''
  year.value = estado.anio ?? ''
  risk.value = estado.gravedad ? clave(estado.gravedad) : ''
  dano.value = estado.dano ?? ''
  sector.value = estado.sector ?? ''
  reiteradas.checked = !!estado.reiteradas
  fijarOrden(vista === 'incidentes' ? estado.orden : undefined)
  void actualizar(false, true, { vista, filtros: estado })
}
