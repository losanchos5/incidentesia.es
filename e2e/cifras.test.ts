import { expect, test } from 'bun:test'
import { estadisticas } from '../src/data/estadisticas'
import { cifras, conteos, delGrupo, logoInicial, reiteradas } from '../src/data/registro'

const caso = (entidad: string, tipo: 'incidente' | 'prueba' = 'incidente') => ({ entidad, tipo })

test('las pruebas propias no cuentan como incidentes ni como entidades', () => {
  const { incidentes, pruebas, entidades } = cifras([
    caso('acme'),
    caso('acme', 'prueba'),
    caso('solo-prueba', 'prueba'),
  ])
  expect([incidentes, pruebas, entidades]).toEqual([1, 2, 1])
})

test('las entidades genéricas no cuentan como entidades ni como reiteradas', () => {
  const lista = [caso('sinidentificar'), caso('sinidentificar'), caso('abogacia'), caso('acme')]
  expect(cifras(lista)).toMatchObject({ incidentes: 4, entidades: 1 })
  expect([...reiteradas(lista)]).toEqual([])
})

test('los contadores de las pestañas reparten los casos sin contar las pruebas ni las genéricas como entidades', () => {
  const lista = [caso('sinidentificar'), caso('particulares'), caso('acme'), caso('acme', 'prueba'), caso('otra')]
  expect(conteos(lista)).toEqual({ todos: 4, conEntidad: 2, sinEntidad: 2, entidades: 2 })
  expect(delGrupo(lista, 'sin-entidad').map((b) => b.entidad)).toEqual(['sinidentificar', 'particulares'])
})

test('reiteradas exige dos incidentes y no suma pruebas', () => {
  expect([...reiteradas([caso('acme'), caso('acme', 'prueba'), caso('otra'), caso('otra')])]).toEqual(['otra'])
})

test('las estadísticas no cuentan las pruebas propias', () => {
  const base = { gravedad: 'Alta', danos: ['estafa'], sector: 'Comercio' } as const
  const c = estadisticas([
    { ...base, fecha: '2026-01-10', tipo: 'incidente' },
    { ...base, fecha: '2026-03-05', tipo: 'incidente' },
    { ...base, fecha: '2026-03-06', tipo: 'prueba' },
  ])
  expect([c.total, c.pruebas]).toEqual([2, 1])
  expect(c.porAnio).toEqual([['2026', 2]])
  // El mes sin casos aparece con cero, para que la gráfica no se salte febrero.
  expect(c.mensual.map((m) => m.valor)).toEqual([1, 0, 1])
})

test('la inicial del icono se escapa', () => {
  expect(logoInicial('<script>', 28)).toContain('>&lt;<')
})
