import type { Grupo } from './filtros.ts'
import type { Dano } from './guias.ts'

export const gravedades = ['Muy alta', 'Alta', 'Media', 'Baja'] as const
export type Gravedad = (typeof gravedades)[number]

export type Tipo = 'incidente' | 'prueba'

/** Lectura editorial del caso según el Reglamento (UE) 2024/1689. */
export const ambitos = {
  prohibida:
    'Desde el 2 de diciembre de 2026, el artículo 5 prohíbe los sistemas cuya finalidad sea generar imágenes, vídeos o audios íntimos sin consentimiento o material de abuso sexual infantil, y los que lo permitan de forma previsible sin medidas de seguridad razonables. La prohibición se dirige a quien ofrece el sistema o lo usa en su actividad profesional, no a un particular.',
  alto: 'Los sistemas de los anexos I y III son de alto riesgo (artículo 6) y sus obligaciones se aplican desde el 2 de diciembre de 2027 (anexo\u00a0III) o el 2 de agosto de 2028 (anexo\u00a0I). Los que ya estaban en uso antes de esas fechas solo quedan sujetos si su diseño cambia después de forma significativa, salvo los destinados a autoridades públicas, que deben cumplir antes del 2 de agosto de 2030 (artículo 111.2).',
  transparencia:
    'El artículo 50 obliga, desde el 2 de agosto de 2026, a avisar de que se habla con una IA y a señalar el contenido sintético y los deepfakes.',
  general:
    'El capítulo V del Reglamento fija obligaciones para los proveedores de modelos de IA de uso general, desde el 2 de agosto de 2025.',
  minimo:
    'Ninguna de las categorías del Reglamento encaja con claridad en un sistema de este tipo. Pueden aplicarse otras normas.',
} as const
export type Ambito = keyof typeof ambitos

/** Supuestos del artículo 3.49 en los que el incidente sería «grave». */
export const supuestos = {
  a: 'la muerte de una persona o un daño grave a su salud',
  b: 'una alteración grave e irreversible de una infraestructura crítica',
  c: 'el incumplimiento de obligaciones que protegen los derechos fundamentales',
  d: 'un daño grave a la propiedad o al medio ambiente',
} as const
export type Supuesto = keyof typeof supuestos
/** Nombre corto del supuesto para la ficha: no afirma un incumplimiento. */
export const materias: Record<Supuesto, string> = {
  a: 'la vida y la salud',
  b: 'infraestructuras críticas',
  c: 'derechos fundamentales',
  d: 'la propiedad y el medio ambiente',
}

/** Entidades que agrupan casos sin una entidad identificada: no cuentan como entidades. */
export const genericas = ['sinidentificar', 'abogacia', 'judicatura', 'particulares'] as const
export const esGenerica = (id: string) => (genericas as readonly string[]).includes(id)

/** La carta de Pregunta.astro cita el RGPD: no vale para datos policiales, que siguen la Ley Orgánica 7/2021. */
export const ofreceCarta = (id: string) => !esGenerica(id) && id !== 'interior'

/** Qué sostiene el caso, del más fuerte al más débil. No mide la gravedad. */
export const respaldos = {
  sentencia: 'Sentencia',
  resolucion: 'Resolución',
  auditoria: 'Auditoría',
  policial: 'Investigación policial',
  reconocido: 'Reconocido por la entidad',
  periodistica: 'Investigación periodística',
  abierta: 'Investigación abierta',
} as const
export type Respaldo = keyof typeof respaldos
/** Una resolución que impone una multa se rotula «Multa». */
export const rotuloRespaldo = (respaldo: Respaldo, sancion?: Pick<Sancion, 'tipo'> | null) =>
  respaldo === 'resolucion' && sancion?.tipo === 'multa' ? 'Multa' : respaldos[respaldo]

/** Columnas de la entidad que deciden sus etiquetas. */
export interface Distintivos {
  /** Sociedad del IBEX 35: la propia entidad o su matriz. */
  ibex35: string | null
  /** 1 si factura más de 1.000 millones de euros al año. */
  gran_empresa: number
  /** Empresa pública, organismo público o null si es privada. */
  publica: 'empresa' | 'organismo' | null
  /** Administración con menos de la mitad del capital, como «SEPI, 10 %». */
  participacion_publica: string | null
}
export interface Resumen extends Distintivos {
  entidad: string
  nombre: string
  fecha: string
  tipo: Tipo
  gravedad: Gravedad
  resumen: string
  titulo: string
  afectados: string
  danos: Dano[]
  /** 1 si puede no ser IA según el artículo 3.1 del Reglamento. */
  dudosa_ia: number
  /** Día en que hay que volver a mirar el caso, o null si no queda nada pendiente. */
  revisar: string | null
}
export interface Incidente extends Resumen {
  respaldo: Respaldo
  hechos: string
  respuesta: string
  consejo: string
  revision: string
  fuentes: [string, string][]
}
/** Situación de una multa según las fuentes. */
export const estados = {
  pagada: 'Pagada',
  confirmada: 'Confirmada por un tribunal',
  anunciada: 'Recurso anunciado',
  recurrida: 'Recurrida',
  suspendida: 'Suspendida',
  noconsta: 'Firmeza no indicada',
} as const
export type EstadoMulta = keyof typeof estados
/**
 * Reparte las multas en tres grupos que suman el total: pagadas o confirmadas por un tribunal, recurridas,
 * suspendidas o con recurso anunciado, y sin constancia. Una multa discutida nunca cuenta como firme.
 * Las de la Comisión Europea, por hechos de toda la UE, se listan pero no suman.
 */
export const esEuropea = (s: Pick<Sancion, 'autoridad'>) => s.autoridad === 'Comisión Europea'
export function totalesMultas(multas: Pick<Sancion, 'importe' | 'estado' | 'autoridad'>[]) {
  const grupos = { firmes: { n: 0, importe: 0 }, discutidas: { n: 0, importe: 0 }, sinConstancia: { n: 0, importe: 0 } }
  for (const m of multas) {
    if (esEuropea(m)) continue
    const g =
      m.estado === 'pagada' || m.estado === 'confirmada'
        ? grupos.firmes
        : m.estado === 'recurrida' || m.estado === 'suspendida' || m.estado === 'anunciada'
          ? grupos.discutidas
          : grupos.sinConstancia
    g.n++
    g.importe += m.importe ?? 0
  }
  const { firmes, discutidas, sinConstancia } = grupos
  return { n: firmes.n + discutidas.n + sinConstancia.n, importe: firmes.importe + discutidas.importe + sinConstancia.importe, ...grupos }
}

export interface Sancion {
  entidad: string
  fecha: string
  autoridad: string
  /** Una resolución es un procedimiento cuyo resultado no recoge la ficha. */
  tipo: 'multa' | 'infraccion' | 'apercibimiento' | 'resolucion' | 'cautelar'
  /** Solo en las multas. */
  estado: EstadoMulta | null
  /** Multa fijada, en euros, o null si no consta. */
  importe: number | null
  /** Lo que se pagó con las reducciones, si consta. */
  pagado: number | null
  nota: string | null
  expediente: string | null
  url: string | null
}
export interface Entidad extends Distintivos {
  id: string
  nombre: string
  /** Sin contar las pruebas propias. */
  incidentes: number
  pruebas: number
  ultima: string
}

/** Casos que destaca la portada: los de mayor gravedad entre los más recientes. */
export const graves = { gravedades: ['Muy alta', 'Alta'], dias: 30, cantidad: 4 } as const

export const esPrueba = (b: { tipo: Tipo }) => b.tipo === 'prueba'
export const slug = (b: Pick<Resumen, 'entidad' | 'fecha'>) => b.entidad + '-' + b.fecha
export const original = (id: string) => '/logos/' + id + '.png'
export const miniatura = (id: string) => '/logos/' + id + '.avif'
// Crear un formateador cuesta más que usarlo, y cada lista escribe cientos de fechas.
const formato = (month: 'short' | 'long') =>
  new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', day: 'numeric', month, year: 'numeric' })
// PURE los deja fuera del JavaScript del buscador, que no escribe fechas.
const largo = /* @__PURE__ */ formato('long')
const corto = /* @__PURE__ */ formato('short')
export const fecha = (iso: string, corta = false) => (corta ? corto : largo).format(new Date(iso))

type Caso = Pick<Resumen, 'entidad' | 'tipo'>

/** Cifras de una lista: las pruebas propias van aparte y las entidades genéricas no cuentan. */
export function cifras(lista: Caso[]) {
  const ids = new Set<string>()
  let pruebas = 0
  for (const b of lista) {
    if (esPrueba(b)) pruebas++
    else if (!esGenerica(b.entidad)) ids.add(b.entidad)
  }
  return { incidentes: lista.length - pruebas, pruebas, entidades: ids.size, ids }
}

/** Los casos de entidades con entidad o, en «sin-entidad», los de las genéricas. Sin grupo, la misma lista. */
export const delGrupo = <T extends { entidad: string }>(lista: T[], grupo?: Grupo) =>
  grupo ? lista.filter((b) => esGenerica(b.entidad) === (grupo === 'sin-entidad')) : lista

/** Contadores de las pestañas. Recibe la lista con todos los filtros menos el grupo. */
export function conteos(lista: Caso[]) {
  const { incidentes, entidades } = cifras(lista)
  const sinEntidad = cifras(delGrupo(lista, 'sin-entidad')).incidentes
  return { todos: incidentes, conEntidad: incidentes - sinEntidad, sinEntidad, entidades }
}
export type Conteos = ReturnType<typeof conteos>

/** Entidades con más de un incidente. Ni las pruebas propias ni las genéricas cuentan. */
export function reiteradas(lista: Caso[]) {
  const cuenta = new Map<string, number>()
  for (const b of lista) if (!esPrueba(b) && !esGenerica(b.entidad)) cuenta.set(b.entidad, (cuenta.get(b.entidad) ?? 0) + 1)
  return new Set([...cuenta].filter(([, n]) => n > 1).map(([id]) => id))
}

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
/** Cuadro neutro con la inicial de la entidad, para las que no tienen icono en public/logos. */
export const logoInicial = (nombre: string, size: number) =>
  `<svg class="logo-inicial" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 28 28"><rect width="28" height="28" rx="6" fill="currentColor" fill-opacity=".12"/><text x="14" y="19.5" text-anchor="middle" font-size="15" font-weight="600" fill="currentColor">${((nombre.trim()[0] ?? '?').toUpperCase()).replace(/[&<>"]/g, (c) => escapes[c])}</text></svg>`
