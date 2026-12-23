import { sitio } from './sitio.ts'
import { esGenerica, esPrueba, fecha, gravedades, type Incidente, type Resumen } from './registro.ts'

/** Google puede recortar los títulos y las descripciones más largos. */
export const limites = { titulo: 65, descripcion: 165 }
const marca = ' · ' + sitio.nombre

/** La primera opción que cabe. Van de la más completa a la más corta. */
const elegir = (maximo: number, ...opciones: string[]) =>
  opciones.find((texto) => texto.length <= maximo) ?? opciones.at(-1)!

/** Añade el nombre de la web solo si cabe: Google ya lo muestra encima del título. */
export const conMarca = (titulo: string) => elegir(limites.titulo, titulo + marca, titulo)

const mesAnio = /* @__PURE__ */ new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})

export function tituloIncidente({
  entidad,
  nombre,
  fecha,
  resumen,
  tipo,
}: Pick<Resumen, 'entidad' | 'nombre' | 'fecha' | 'resumen' | 'tipo'>) {
  const anio = fecha.slice(0, 4)
  const mes = mesAnio.format(new Date(fecha))
  const base = esPrueba({ tipo }) ? 'Prueba propia' : 'Incidente de IA'
  // Una entidad genérica no es quien lo causó: el título no la nombra.
  const de = esGenerica(entidad) ? base : `${base} en ${nombre}`
  return elegir(
    limites.titulo,
    `${de} (${anio}) · ${resumen}`,
    `${de} · ${resumen}`,
    `${de} (${mes})`,
    `${de} (${anio})`,
    `${nombre} (${anio})`,
  )
}

const regexFrases = new Map<number, RegExp>()
/** Las frases enteras que caben en la descripción, si pasan del mínimo de caracteres. */
function frases(texto: string, minimo: number) {
  let patron = regexFrases.get(minimo)
  if (!patron) {
    patron = new RegExp(`^.{${minimo},}[.?!»](?= [\\p{Lu}\\d¿¡«])`, 'u')
    regexFrases.set(minimo, patron)
  }
  // Dos caracteres más para comprobar que tras el punto empieza otra frase.
  const inicio = texto.slice(0, limites.descripcion + 2)
  return inicio.match(patron)?.[0]
}

/** Los hechos completos o, si no caben, sus primeras frases, con el titular delante si hay sitio. */
export function descripcionIncidente({ hechos, titulo }: Pick<Incidente, 'hechos' | 'titulo'>) {
  if (hechos.length <= limites.descripcion) return hechos
  return (
    frases(`${titulo}. ${hechos}`, titulo.length + 2) ??
    frases(hechos, 80) ??
    `${titulo}. Consulta a quién afectó, qué se hizo y qué puedes hacer.`
  )
}

export const tituloEntidad = (nombre: string, generica = false) =>
  generica
    ? elegir(
        limites.titulo,
        `${nombre}: casos de IA sin entidad identificada`,
        `${nombre}: casos de IA`,
        nombre,
      )
    : elegir(
        limites.titulo,
        `Incidentes de IA de ${nombre}`,
        `Incidentes de ${nombre}`,
        `${nombre}: incidentes`,
        nombre,
      )

const lista = /* @__PURE__ */ new Intl.ListFormat('es')

/** «2 de gravedad alta y 5 de gravedad media». */
export const porGravedad = (casos: Pick<Resumen, 'gravedad'>[]) => {
  const conteo = gravedades.map(() => 0)
  for (const c of casos) conteo[gravedades.indexOf(c.gravedad)]++
  const partes: string[] = []
  for (let i = 0; i < gravedades.length; i++)
    if (conteo[i]) partes.push(`${conteo[i]} de gravedad ${gravedades[i].toLowerCase()}`)
  return lista.format(partes)
}

const casosDe = (n: number) => (n === 1 ? '1 caso documentado' : `${n} casos documentados`)

/** Resumen de los casos de una entidad. Van del más reciente al más antiguo. */
export function resumirHistorial(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'gravedad'>[],
  generica = false,
) {
  const [ultimo] = casos
  const gravedad = ultimo.gravedad.toLowerCase()
  const sujeto = generica ? `«${nombre}» agrupa` : `${nombre} registra`
  if (casos.length === 1)
    return `${sujeto} 1 caso documentado, publicado el ${fecha(ultimo.fecha)} y de gravedad ${gravedad}.`
  const niveles = casos.every((c) => c.gravedad === ultimo.gravedad)
    ? `${casos.length === 2 ? 'ambos' : 'todos'} de gravedad ${gravedad}`
    : porGravedad(casos)
  return `${sujeto} ${casosDe(casos.length)} entre el ${fecha(casos.at(-1)!.fecha)} y el ${fecha(ultimo.fecha)}: ${niveles}.`
}

export function descripcionEntidad(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'gravedad'>[],
  historial = resumirHistorial(nombre, casos),
) {
  return elegir(
    limites.descripcion,
    historial + ' Consulta a quién afectaron, qué se hizo y las fuentes.',
    historial + ' Consulta las fuentes.',
    historial,
    `${nombre}: ${casosDe(casos.length)}, el último del ${fecha(casos[0].fecha)}. Consulta las fuentes.`,
  )
}
