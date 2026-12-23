import { danos, danosConGuia, type Dano } from './guias.ts'
import { esGenerica, esPrueba, gravedades, type Ambito, type Gravedad, type Tipo } from './registro.ts'

/** Nombre corto de cada ámbito del Reglamento para las gráficas. */
export const nombresAmbito: Record<Ambito, string> = {
  prohibida: 'Materia del artículo 5',
  alto: 'Alto riesgo (art. 6 y anexos)',
  transparencia: 'Transparencia (art. 50)',
  general: 'Modelo de uso general',
  minimo: 'Sin categoría clara',
}

interface Caso {
  fecha: string
  tipo: Tipo
  gravedad: Gravedad
  danos: Dano[]
  sector: string
  ambito?: Ambito
}

/** Sector con el que cuenta un caso en las gráficas: las entidades genéricas van juntas. */
export const sectorVisible = (entidad: string, sector: string) =>
  esGenerica(entidad) ? 'Sin entidad identificada' : sector

const porValor = (pares: [string, number][]) => pares.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))

/** Cifras del propio registro. Las pruebas propias no cuentan como incidentes. */
export function estadisticas(lista: Caso[]) {
  const casos = lista.filter((b) => !esPrueba(b))
  const contar = (clave: (b: Caso) => string | string[] | undefined) => {
    const cuenta = new Map<string, number>()
    for (const b of casos)
      for (const k of [clave(b) ?? []].flat()) cuenta.set(k, (cuenta.get(k) ?? 0) + 1)
    return cuenta
  }
  const porMes = contar((b) => b.fecha.slice(0, 7))
  const meses = [...porMes.keys()].sort()
  const mensual: { periodo: string; valor: number }[] = []
  if (meses.length) {
    // Todos los meses entre el primero y el último, también los vacíos.
    let [y, m] = meses[0].split('-').map(Number)
    for (;;) {
      const periodo = `${y}-${String(m).padStart(2, '0')}`
      mensual.push({ periodo, valor: porMes.get(periodo) ?? 0 })
      if (periodo === meses.at(-1)) break
      if (++m > 12) [y, m] = [y + 1, 1]
    }
  }
  const dano = contar((b) => b.danos)
  const gravedad = contar((b) => b.gravedad)
  const ambito = contar((b) => b.ambito)
  return {
    total: casos.length,
    pruebas: lista.length - casos.length,
    porAnio: [...contar((b) => b.fecha.slice(0, 4))].sort((a, b) => a[0].localeCompare(b[0])),
    porDano: porValor(danos.map((d): [string, number] => [danosConGuia[d].nombre, dano.get(d) ?? 0]).filter(([, n]) => n)),
    porGravedad: gravedades.map((g): [string, number] => [g, gravedad.get(g) ?? 0]),
    porSector: porValor([...contar((b) => b.sector)]),
    porAmbito: (Object.keys(nombresAmbito) as Ambito[])
      .map((a): [string, number] => [nombresAmbito[a], ambito.get(a) ?? 0])
      .filter(([, n]) => n),
    mensual,
  }
}
