import { completarIncidente, leerDetalles, leerIndice, type Entrada } from './almacen'
import { contiene, normalizar, palabras } from './busqueda'
import { claveSector, ordenar, type Filtros, type Grupo } from './filtros'
import { estadisticas as calcular, sectorVisible } from './estadisticas'
import { delGrupo, esPrueba, graves, type Entidad, type Incidente, type Resumen } from './registro'

export async function totales() {
  return (await leerIndice()).totales
}

export async function ultimas(cantidad: number, grupo?: Grupo): Promise<Resumen[]> {
  return delGrupo((await leerIndice()).incidentes, grupo).slice(0, cantidad)
}

/** Los de mayor gravedad del último mes, sin pruebas propias. Con la misma gravedad, primero el más reciente. */
export async function masGraves(): Promise<Resumen[]> {
  const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
  const { incidentes } = await leerIndice()
  const [primero, segundo] = graves.gravedades
  const mayores: Entrada[] = []
  const siguientes: Entrada[] = []
  // incidentes está ordenado por fecha DESC: en cuanto baja de «desde», no hay más recientes.
  for (const b of incidentes) {
    if (b.fecha < desde) break
    if (esPrueba(b)) continue
    if (b.gravedad === primero) {
      mayores.push(b)
      if (mayores.length === graves.cantidad) return mayores
    } else if (b.gravedad === segundo && mayores.length + siguientes.length < graves.cantidad) {
      siguientes.push(b)
    }
  }
  return mayores.concat(siguientes).slice(0, graves.cantidad)
}

export async function recientesPorRevision(cantidad: number): Promise<Entrada[]> {
  return (await leerIndice()).porRevision().slice(0, cantidad)
}

export async function anios() {
  return (await leerIndice()).anios()
}

/** Nombres de los sectores del registro, por orden alfabético. */
export async function sectores() {
  return (await leerIndice()).sectores()
}

/** Una URL con un sector que no existe debe dar 404. */
export async function existeSector(clave?: string) {
  return !clave || (await sectores()).some((s) => claveSector(s) === clave)
}

// Los textos normalizados solo se calculan una vez por ficha: cada pulsación del buscador los recorre.
const textos = new WeakMap<Entrada, string>()
function textoDe(b: Entrada) {
  let texto = textos.get(b)
  if (texto === undefined) {
    texto = normalizar([b.nombre, b.entidad, b.resumen, b.afectados, b.titulo].join(' '))
    textos.set(b, texto)
  }
  return texto
}

export async function filtrar({
  anio,
  gravedad,
  dano,
  sector: clave,
  reiteradas,
  grupo,
  q,
  orden,
}: Filtros): Promise<Entrada[]> {
  const idx = await leerIndice()
  const buscadas = palabras(q)
  const sector = clave && idx.sectores().find((s) => claveSector(s) === clave)
  if (clave && !sector) return []
  const origen = anio ? (idx.porAnio().get(anio) ?? []) : idx.incidentes
  if (!gravedad && !dano && !sector && !reiteradas && !buscadas.length) return ordenar(delGrupo(origen, grupo), orden)

  const repetidas = reiteradas ? idx.reiteradas() : undefined
  const resultado = origen.filter(
    (b) =>
      (!gravedad || b.gravedad === gravedad) &&
      (!dano || b.danos.includes(dano)) &&
      (!sector || idx.entidades.get(b.entidad)!.sector === sector) &&
      (!repetidas || repetidas.has(b.entidad)) &&
      contiene(textoDe(b), buscadas),
  )
  return ordenar(delGrupo(resultado, grupo), orden)
}

/** Entidades con su recuento completo, también cuando la lista está filtrada. */
export async function entidades(ids?: Set<string>): Promise<Entidad[]> {
  const ordenadas = (await leerIndice()).entidadesOrdenadas()
  return ids ? ordenadas.filter((e) => ids.has(e.id)) : ordenadas
}

export async function ficha(id: string) {
  const idx = await leerIndice()
  const entrada = idx.porSlug.get(id)
  if (!entrada) return null
  const detalles = await leerDetalles()
  const incidente = completarIncidente(entrada, detalles.porSlug.get(id)!)
  return { incidente, total: idx.porEntidad.get(entrada.entidad)!.length }
}

export async function historial(id: string) {
  const idx = await leerIndice()
  const entidad = idx.entidades.get(id)
  const entradas = idx.porEntidad.get(id)
  if (!entidad || !entradas?.length) return null
  const detalles = await leerDetalles()
  const casos: Incidente[] = entradas.map((e) => completarIncidente(e, detalles.porSlug.get(e.slug)!))
  // Los casos del mismo sector, del más cercano en el tiempo al más lejano.
  const ref = entradas[0].fechaMs
  const casosSector = (idx.porSector().get(entidad.sector) ?? []).toSorted(
    (a, b) => Math.abs(a.fechaMs - ref) - Math.abs(b.fechaMs - ref) || (a.entidad < b.entidad ? -1 : 1),
  )
  return { ...entidad, casos, casosSector }
}

export async function indice() {
  return leerIndice()
}

/** Cifras del registro para la portada, calculadas con el índice. */
export async function estadisticas() {
  const idx = await leerIndice()
  // El índice no trae el ámbito: la portada no usa esa gráfica.
  const { porAmbito: _, ...cifras } = calcular(
    idx.incidentes.map((b) => ({ ...b, sector: sectorVisible(b.entidad, idx.entidades.get(b.entidad)!.sector) })),
  )
  return cifras
}
