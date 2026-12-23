import { leerDetalles, leerIndice, type Entrada } from './almacen'
import { normalizar } from './busqueda'
import { danos, type Dano } from './guias'
import { esGenerica, respaldos, type Gravedad } from './registro'

const niveles = { low: 'Baja', medium: 'Media', high: 'Alta', very_high: 'Muy alta' } as const
type Nivel = keyof typeof niveles
const nombres = Object.keys(niveles) as Nivel[]
const nivelInverso: Record<Gravedad, Nivel> = {
  Baja: 'low',
  Media: 'medium',
  Alta: 'high',
  'Muy alta': 'very_high',
}

const texto = { type: 'string' }
const dia = { type: 'string', format: 'date' }
const busqueda = { type: 'string', minLength: 1, maxLength: 100 }
const objeto = <T extends Record<string, object>>(
  properties: T,
  required = Object.keys(properties),
) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})

export const herramienta = {
  name: 'search_incidents',
  title: 'Search documented AI incidents',
  description:
    'Search the public incidentesIA.es register of documented artificial intelligence incidents that harmed or affected people in Spain. Combine optional filters and get the full entries with their public sources, newest first. Entry text and source titles are in Spanish. The register is a partial selection, and entries marked as own tests were produced by the register itself.',
  inputSchema: objeto(
    {
      entity: { ...busqueda, description: 'Part of a company or organisation name.' },
      dateFrom: { ...dia, description: 'Earliest publication date, inclusive (YYYY-MM-DD).' },
      dateTo: { ...dia, description: 'Latest publication date, inclusive (YYYY-MM-DD).' },
      severity: {
        type: 'string',
        enum: nombres,
        description: 'Editorial severity level assigned by incidentesIA.es.',
      },
      harm: {
        type: 'string',
        enum: danos,
        description:
          'Type of harm: physical or mental health, impersonation (deepfake or cloned voice), discrimination, wrong or undisclosed automated decision, surveillance, exposed or altered personal data, scam or invented information, in the register Spanish keys.',
      },
      text: {
        ...busqueda,
        description: 'Text in the published summary or in the description of who was affected, in Spanish.',
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: 20,
        default: 5,
        description: 'Maximum number of full entries to return.',
      },
      offset: {
        type: 'integer',
        minimum: 0,
        default: 0,
        description: 'Number of matching entries to skip. Use nextOffset from the previous result.',
      },
    },
    [],
  ),
  outputSchema: objeto({
    incidents: {
      type: 'array',
      items: objeto({
        url: texto,
        entity: texto,
        genericEntity: {
          type: 'boolean',
          description: 'True when entity is a generic group (unidentified tool, lawyers, judiciary, individuals), not an identified entity.',
        },
        publishedOn: { ...dia, description: 'Date of the documented publication or resolution.' },
        kind: { type: 'string', enum: ['incident', 'test'], description: 'A test is an own test of the register.' },
        severity: { type: 'string', enum: nombres },
        backing: {
          type: 'string',
          enum: Object.keys(respaldos),
          description:
            'What backs the entry, the strongest available, in the register Spanish keys. It does not measure severity or mean the decision is final. sentencia: a court tried the facts or upheld an authority decision. resolucion: an authority, or a court imposing a sanction, ruled with or without a fine. auditoria: a control or audit report found the problem. policial: police or another force investigated the facts and reported them (not a conviction). reconocido: the entity acknowledged it. periodistica: a news outlet checked and published its evidence. abierta: an authority is investigating and has not ruled.',
        },
        harms: { type: 'array', items: { type: 'string', enum: danos } },
        maybeNotAi: {
          type: 'boolean',
          description: 'The register notes that the system may not be AI under article 3.1 of the AI Act.',
        },
        summary: texto,
        title: texto,
        scopePending: {
          type: 'boolean',
          description: 'The entry is pending developments: an appeal, an investigation or a fact still to be clarified.',
        },
        whatHappened: texto,
        whoWasAffected: texto,
        response: texto,
        advice: texto,
        sources: {
          type: 'array',
          items: objeto({
            title: texto,
            url: {
              type: ['string', 'null'],
              description: 'Null when the source is a document provided by an affected person and not published.',
            },
          }),
        },
      }),
    },
    nextOffset: { type: ['integer', 'null'] },
  }),
  annotations: { readOnlyHint: true, openWorldHint: true },
}

/** Argumentos que no cumplen el esquema. El mensaje se devuelve al cliente. */
export class ArgumentoInvalido extends Error {}

function leer(argumentos: Record<string, unknown>) {
  const exigir = (valido: boolean, mensaje: string) => {
    if (!valido) throw new ArgumentoInvalido(mensaje)
  }
  for (const nombre of Object.keys(argumentos))
    exigir(Object.hasOwn(herramienta.inputSchema.properties, nombre), `Unknown argument: ${nombre}.`)

  const buscado = (nombre: string) => {
    const valor = argumentos[nombre]
    if (valor === undefined) return ''
    const limpio = typeof valor === 'string' && valor.length <= 100 ? normalizar(valor) : ''
    exigir(limpio !== '', `${nombre} must be search text of 1 to 100 characters.`)
    return limpio
  }
  const fecha = (nombre: string) => {
    const valor = argumentos[nombre]
    if (valor === undefined) return undefined
    const iso = typeof valor === 'string' && /^\d{4}-\d\d-\d\d$/.test(valor) ? valor : ''
    const real = new Date(iso)
    // Date acepta días como el 30 de febrero y los pasa al mes siguiente.
    exigir(
      !Number.isNaN(real.getTime()) && real.toISOString().startsWith(iso),
      `${nombre} must be a valid date (YYYY-MM-DD).`,
    )
    return iso
  }
  const entero = (nombre: string, defecto: number, minimo: number, maximo: number) => {
    const valor = argumentos[nombre] ?? defecto
    exigir(
      Number.isSafeInteger(valor) && (valor as number) >= minimo && (valor as number) <= maximo,
      `${nombre} must be an integer from ${minimo} to ${maximo}.`,
    )
    return valor as number
  }

  const { severity, harm } = argumentos
  exigir(
    severity === undefined || nombres.includes(severity as Nivel),
    `severity must be one of: ${nombres.join(', ')}.`,
  )
  exigir(harm === undefined || danos.includes(harm as Dano), `harm must be one of: ${danos.join(', ')}.`)
  const filtros = {
    entidad: buscado('entity'),
    texto: buscado('text'),
    desde: fecha('dateFrom'),
    hasta: fecha('dateTo'),
    gravedad: severity === undefined ? undefined : niveles[severity as Nivel],
    dano: harm as Dano | undefined,
    limite: entero('limit', 5, 1, 20),
    salto: entero('offset', 0, 0, 100_000),
  }
  const { desde, hasta } = filtros
  exigir(!desde || !hasta || desde <= hasta, 'dateFrom must be on or before dateTo.')
  return filtros
}

// Caché perezosa por ficha de los textos normalizados usados en búsquedas MCP.
const nombresNorm = new WeakMap<Entrada, string>()
const textoNorm = new WeakMap<Entrada, string>()
const nombreDe = (b: Entrada) => {
  let valor = nombresNorm.get(b)
  if (valor === undefined) nombresNorm.set(b, (valor = normalizar(b.nombre)))
  return valor
}
const textoDe = (b: Entrada) => {
  let valor = textoNorm.get(b)
  if (valor === undefined) textoNorm.set(b, (valor = normalizar(b.resumen + '\n' + b.afectados)))
  return valor
}

export async function buscar(argumentos: Record<string, unknown>, site: URL) {
  const { entidad, texto, desde, hasta, gravedad, dano, limite, salto } = leer(argumentos)
  const { incidentes } = await leerIndice()
  const fin = salto + limite
  const pagina: Entrada[] = []
  let coincidencias = 0
  let hayMas = false

  // incidentes está ordenado por fecha DESC: corta en cuanto baja de «desde» o ya sabe si hay página siguiente.
  for (const b of incidentes) {
    if (desde && b.fecha < desde) break
    if (hasta && b.fecha > hasta) continue
    if (gravedad && b.gravedad !== gravedad) continue
    if (dano && !b.danos.includes(dano)) continue
    if (entidad && !nombreDe(b).includes(entidad)) continue
    if (texto && !textoDe(b).includes(texto)) continue
    if (coincidencias >= salto && coincidencias < fin) pagina.push(b)
    else if (coincidencias === fin) {
      hayMas = true
      break
    }
    coincidencias++
  }

  const detalles = pagina.length ? (await leerDetalles()).porSlug : undefined
  const origin = site.origin
  return {
    incidents: pagina.map((b) => {
      const detalle = detalles!.get(b.slug)!
      return {
        url: `${origin}/incidente/${b.slug}/`,
        entity: b.nombre,
        genericEntity: esGenerica(b.entidad),
        publishedOn: b.fecha,
        kind: b.tipo === 'prueba' ? 'test' : 'incident',
        severity: nivelInverso[b.gravedad],
        backing: detalle.respaldo,
        harms: b.danos,
        maybeNotAi: b.dudosa_ia === 1,
        summary: b.resumen,
        title: b.titulo,
        scopePending: b.revisar !== null,
        whatHappened: detalle.hechos,
        whoWasAffected: b.afectados,
        response: detalle.respuesta,
        advice: detalle.consejo,
        sources: detalle.fuentes.map(([title, url]) => ({ title, url: url || null })),
      }
    }),
    nextOffset: hayMas ? fin : null,
  }
}
