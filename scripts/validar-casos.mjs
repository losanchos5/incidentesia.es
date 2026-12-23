// Comprueba los casos de datos/casos/*.json contra docs/ESPEC.md antes de convertirlos en SQL.
// Con --enlaces también pide cada fuente. Uso: node scripts/validar-casos.mjs [--enlaces] [archivo.json]
import { readdirSync, readFileSync } from 'node:fs'
import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'

const carpeta = 'datos/casos'
const gravedades = ['Muy alta', 'Alta', 'Media', 'Baja']
const danos = ['fisico', 'suplantacion', 'discriminacion', 'decision', 'vigilancia', 'datos', 'estafa', 'invento']
const ambitos = ['prohibida', 'alto', 'transparencia', 'general', 'minimo']
const respaldos = ['sentencia', 'resolucion', 'auditoria', 'policial', 'reconocido', 'periodistica', 'abierta']
const sanciones = ['multa', 'infraccion', 'apercibimiento', 'resolucion', 'cautelar']
const estados = ['pagada', 'confirmada', 'anunciada', 'recurrida', 'suspendida', 'noconsta']
/** Única fuente que puede ir sin enlace: no publicamos el documento ni quién lo aportó. */
export const sinEnlace = 'Documento aportado por una persona afectada'
const esTexto = (v) => typeof v === 'string'
// Un enlace https sin usuario ni contraseña: «https://banco.es@otra.com» llevaría a otra.com.
const esHttps = (url) => {
  try {
    const { protocol, username, password } = new URL(url)
    return protocol === 'https:' && !username && !password
  } catch {
    return false
  }
}
const esId = (v) => esTexto(v) && /^[a-z0-9]+$/.test(v)
const esEntero = (v) => Number.isInteger(v) && v >= 0
// Caracteres de control, de formato invisibles (incluidos los de dirección de texto) y separadores de línea: no tienen sitio en una ficha.
const conControl = /[\p{Cc}\p{Cf}\u2028\u2029]/u
const textos = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(textos) : [])
const esDia = (v) => esTexto(v) && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v)

export function leerCasos(archivo) {
  const archivos = archivo ? [archivo] : readdirSync(carpeta).filter((f) => f.endsWith('.json')).sort().map((f) => carpeta + '/' + f)
  return archivos.flatMap((ruta) => JSON.parse(readFileSync(ruta, 'utf8')).map((caso) => ({ ...caso, ruta })))
}

export function erroresDe(casos) {
  const errores = []
  const vistos = new Set()
  const entidades = new Map()
  const sistemas = new Map()
  for (const c of casos) {
    const clave = c.entidad?.id + '-' + c.fecha
    const mal = (texto) => errores.push(`${c.ruta} ${clave}: ${texto}`)
    if (!esId(c.entidad?.id)) mal('entidad.id no válido')
    if (vistos.has(clave)) mal('entidad y fecha repetidas')
    vistos.add(clave)
    for (const [mapa, valor, nombre] of [[entidades, c.entidad, 'entidad'], [sistemas, c.sistema, 'sistema']]) {
      if (!valor) continue
      const previo = mapa.get(valor.id)
      if (previo && previo !== valor.nombre) mal(`${nombre} ${valor.id} tiene dos nombres: ${previo} / ${valor.nombre}`)
      mapa.set(valor.id, valor.nombre)
    }
    if (textos(c).some((t) => conControl.test(t))) mal('lleva caracteres de control')
    if (![undefined, null, 0, 1].includes(c.entidad?.gran_empresa)) mal('entidad.gran_empresa no válido')
    for (const campo of ['nombre', 'sector']) if (!esTexto(c.entidad?.[campo]) || !c.entidad[campo]) mal('falta entidad.' + campo)
    for (const campo of ['ibex35', 'participacion_publica', 'privacidad']) if (c.entidad?.[campo] != null && !esTexto(c.entidad[campo])) mal(`entidad.${campo} no válido`)
    if (c.sistema != null && (!esId(c.sistema.id) || !esTexto(c.sistema.nombre) || [c.sistema.proveedor, c.sistema.descripcion].some((v) => v != null && !esTexto(v))))
      mal('sistema no válido')
    if (![null, 'empresa', 'organismo'].includes(c.entidad?.publica ?? null)) mal('entidad.publica no válido')
    for (const campo of ['resumen', 'titulo', 'hechos', 'afectados', 'respuesta', 'consejo'])
      if (!esTexto(c[campo]) || !c[campo].trim()) mal('falta ' + campo)
    if (c.resumen?.length > 42) mal(`resumen de ${c.resumen.length} caracteres`)
    if (c.titulo?.length > 90) mal(`titulo de ${c.titulo.length} caracteres`)
    if (!esDia(c.fecha)) mal('fecha no válida')
    for (const campo of ['ocurrido', 'revisar']) if (c[campo] != null && !esDia(c[campo])) mal(campo + ' no válida')
    if (c.ocurrido && c.ocurrido > c.fecha) mal('ocurrido es posterior a fecha')
    if (!gravedades.includes(c.gravedad)) mal('gravedad no válida')
    if (!ambitos.includes(c.ambito)) mal('ambito no válido')
    if (!respaldos.includes(c.respaldo)) mal('respaldo no válido')
    if (![null, 'a', 'b', 'c', 'd'].includes(c.supuesto ?? null)) mal('supuesto no válido')
    if (!Array.isArray(c.danos) || !c.danos.length || c.danos.some((d) => !danos.includes(d))) mal('danos no válidos')
    if (!Array.isArray(c.fuentes) || !c.fuentes.length) mal('sin fuentes')
    for (const fuente of Array.isArray(c.fuentes) ? c.fuentes : []) {
      const [titulo, url] = Array.isArray(fuente) ? fuente : []
      if (!esTexto(titulo) || !titulo || !esTexto(url) || !(esHttps(url) || (url === '' && titulo === sinEnlace))) mal('fuente no válida: ' + url)
    }
    if (c.cambios !== undefined) {
      // Un cambio por día y en orden: el día es el ancla de la ficha y el guid del RSS.
      let previo = null
      const valido = (par) => {
        const [dia, nota] = par
        const bien = par.length === 2 && esDia(dia) && (previo === null ? dia >= c.fecha : dia > previo) && dia <= c.revision &&
          esTexto(nota) && nota.length <= 200 && nota === nota.trim() && nota.endsWith('.')
        previo = dia
        return bien
      }
      if (!Array.isArray(c.cambios) || !c.cambios.length || !c.cambios.every((par) => Array.isArray(par) && valido(par))) mal('cambios no válidos')
    }
    if (![undefined, 'incidente', 'prueba'].includes(c.tipo)) mal('tipo no válido')
    if (![undefined, 0, 1].includes(c.dudosa_ia)) mal('dudosa_ia no válido')
    if (!esDia(c.revision) || c.revision < c.fecha) mal('revision no válida')
    if (c.revisar && c.revisar <= c.revision) mal('revisar ha de ser posterior a la revisión')
    const { sancion } = c
    if (sancion?.url != null && !esHttps(sancion.url)) mal('sancion.url no válida')
    if (sancion && (!sanciones.includes(sancion.tipo) || !esTexto(sancion.autoridad) || !sancion.autoridad)) mal('sancion no válida')
    for (const campo of ['nota', 'expediente']) if (sancion?.[campo] != null && !esTexto(sancion[campo])) mal(`sancion.${campo} no válido`)
    // El estado es obligatorio en las multas y no se aplica a las demás.
    if (sancion && (sancion.tipo === 'multa' ? !estados.includes(sancion.estado) : (sancion.estado ?? null) !== null))
      mal('sancion.estado no válido')
    // El importe es obligatorio en las multas.
    if (sancion && (sancion.importe != null || sancion.tipo === 'multa') && !esEntero(sancion.importe)) mal('sancion.importe no válido')
    // `pagado` es una cantidad en euros, no un sí o no.
    if (sancion?.pagado != null && !(esEntero(sancion.pagado) && sancion.pagado > 1 && sancion.pagado <= sancion.importe))
      mal('sancion.pagado no válido')
  }
  return errores
}

const internas = new BlockList()
for (const [red, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]])
  internas.addSubnet(red, bits, 'ipv4')
for (const [red, bits] of [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) internas.addSubnet(red, bits, 'ipv6')

/** Una dirección de bucle local, privada o de enlace local, o un nombre que solo existe en una red interna. */
export async function esInterna(host) {
  host = host.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '')
  if (host === 'localhost' || /\.(localhost|local|internal)$/.test(host)) return true
  // El navegador y fetch dejan pasar `::ffff:127.0.0.1`: BlockList lo trata como la dirección IPv4.
  const familia = isIP(host)
  if (familia) return internas.check(host, 'ipv' + familia)
  // shortcut: entre esta comprobación y la petición el DNS puede cambiar, como en un rebinding; sirve contra
  // enlaces escritos a mano, no contra un servidor DNS hostil.
  const direcciones = await lookup(host, { all: true })
  return direcciones.some(({ address, family }) => internas.check(address, 'ipv' + family))
}

const maxSaltos = 5

/** Pide la URL siguiendo las redirecciones a mano: cada salto pasa por `esInterna`. Devuelve la respuesta o el motivo. */
async function pedirSeguro(url) {
  for (let salto = 0; salto <= maxSaltos; salto++) {
    const { protocol, hostname, username, password } = new URL(url)
    if (!/^https?:$/.test(protocol) || username || password || (await esInterna(hostname))) return { motivo: 'interna' }
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'manual', signal: AbortSignal.timeout(15000) })
    const destino = r.headers.get('location')
    if (r.status < 300 || r.status >= 400 || !destino) return r
    await r.body?.cancel()
    url = new URL(destino, url).href
  }
  return { motivo: 'redirecciones' }
}

/** Muchos medios bloquean los scripts con 401, 403 o 429: solo 404, 410 y los fallos de red cuentan como rotos. */
export async function enlacesRotos(casos) {
  const urls = [...new Set(casos.flatMap((c) => c.fuentes.map(([, url]) => url).filter(Boolean)))]
  const rotos = []
  const pedir = async (url) => {
    try {
      const r = await pedirSeguro(url)
      if (r.motivo) rotos.push(`${r.motivo} ${url}`)
      else {
        if (r.status === 404 || r.status === 410) rotos.push(`${r.status} ${url}`)
        await r.body?.cancel()
      }
    } catch (error) {
      rotos.push(`${error.code ?? error.cause?.code ?? error.name} ${url}`)
    }
  }
  const cola = urls.values()
  await Promise.all(Array.from({ length: 12 }, async () => { for (const url of cola) await pedir(url) }))
  return rotos
}

if (process.argv[1]?.endsWith('validar-casos.mjs')) {
  const casos = leerCasos(process.argv.slice(2).find((a) => !a.startsWith('--')))
  const errores = erroresDe(casos)
  if (process.argv.includes('--enlaces')) errores.push(...(await enlacesRotos(casos)).map((r) => 'enlace: ' + r))
  for (const e of errores) console.error('✗ ' + e)
  console.log(`${casos.length} casos, ${errores.length} errores`)
  process.exitCode = errores.length ? 1 : 0
}
