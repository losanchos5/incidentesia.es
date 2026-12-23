import { beforeAll, expect, test } from 'bun:test'
import { esGenerica } from '../src/data/registro'
import { $, abrir, escribir, hasta, indiceRegistro } from './navegador'

const { e, b } = await indiceRegistro()
const [entidadIdx] = b.find(([i]) => !esGenerica(e[i][0]))!
const [id, nombre] = e[entidadIdx]

beforeAll(() => abrir('/mis-entidades/'))

test('añade una entidad y la guarda solo en el navegador', async () => {
  escribir($<HTMLInputElement>('#entidad'), nombre)
  const anadir = await hasta(() =>
    document.querySelector<HTMLElement>(`#resultados [data-anadir="${id}"]`),
  )
  // Pedir los logos revelaría al servidor qué entidades busca o ha marcado cada persona.
  expect(document.querySelectorAll('#resultados img')).toHaveLength(0)
  anadir.click()
  expect(localStorage.getItem('mis-entidades')).toBe(JSON.stringify([id]))
  expect($('#estado').textContent).toBe(`${nombre} está en tu lista.`)
  expect($('#lista').hidden).toBe(false)
  expect($('#casos a').getAttribute('href')).toStartWith(`/incidente/${id}-`)
  expect(document.querySelectorAll('#lista img')).toHaveLength(0)
})

test('quitarla vacía la lista', () => {
  $(`[data-quitar="${id}"]`).click()
  expect(localStorage.getItem('mis-entidades')).toBeNull()
  expect($('#lista').hidden).toBe(true)
})

// Una búsqueda que ya no funcionara tampoco mostraría la genérica: por eso se busca algo que casa con las dos.
test('las entidades genéricas no se pueden marcar', async () => {
  const limpiar = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const [idGenerica, nombreGenerica] = e.find(([id]) => esGenerica(id))!
  const reales = e.filter(([id]) => !esGenerica(id))
  const casan = (q: string) => reales.filter(([i, n]) => limpiar(n).includes(q) || i.includes(q))
  const nombre = limpiar(nombreGenerica)
  // Una cadena del nombre de la genérica que casa con pocas reales, para que la lista (máximo 8) las muestre todas.
  let q = ''
  for (let i = 0; i < nombre.length; i++)
    for (let j = i + 2; j <= nombre.length; j++) {
      const trozo = nombre.slice(i, j)
      if (trozo.length > q.length && trozo.trim() === trozo && casan(trozo).length >= 1 && casan(trozo).length <= 6) q = trozo
    }
  expect(q).not.toBe('')
  escribir($<HTMLInputElement>('#entidad'), q)
  await hasta(() => document.querySelector(`#resultados [data-anadir="${casan(q)[0][0]}"]`))
  expect(document.querySelector(`#resultados [data-anadir="${idGenerica}"]`)).toBeNull()
})
