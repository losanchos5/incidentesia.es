import { expect, test } from 'bun:test'
import { leer, ruta } from '../src/data/filtros'

test('el daño se combina con los demás filtros en una sola URL canónica', () => {
  const url = ruta('incidentes', { anio: '2026', gravedad: 'Muy alta', dano: 'suplantacion', reiteradas: true })
  expect(url).toBe('/incidentes/2026/gravedad-muy-alta/dano-suplantacion/reiteradas/')
  expect(leer(url.replace('/incidentes/', ''), new URLSearchParams())).toEqual({
    anio: '2026',
    gravedad: 'Muy alta',
    dano: 'suplantacion',
    reiteradas: true,
    q: undefined,
    orden: undefined,
  })
})

test('el grupo cierra la URL de incidentes y no existe en la de entidades', () => {
  const url = ruta('incidentes', { anio: '2026', grupo: 'sin-entidad' })
  expect(url).toBe('/incidentes/2026/sin-entidad/')
  expect(leer('2026/sin-entidad', new URLSearchParams())).toMatchObject({ anio: '2026', grupo: 'sin-entidad' })
  expect(ruta('entidades', { anio: '2026', grupo: 'sin-entidad' })).toBe('/entidades/2026/')
  // Dos grupos darían dos URL para la misma lista.
  expect(leer('con-entidad/sin-entidad', new URLSearchParams())).toBeNull()
})

test('un daño que no existe da 404', () => {
  expect(leer('dano-inventado', new URLSearchParams())).toBeNull()
})
