import { beforeAll, expect, test } from 'bun:test'
import type { Window } from 'happy-dom'
import { danos, danosConGuia } from '../src/data/guias'
import { esGenerica } from '../src/data/registro'
import { $, abrir, delServidor, escribir, hasta, indiceRegistro } from './navegador'

const fichas = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

// El listado se filtra en el navegador y ha de dar lo mismo que la página del Worker.
async function comoElServidor() {
  const servidor = await delServidor(location.pathname + location.search)
  expect($('#titulo').textContent).toBe($('#titulo', servidor).textContent)
  // Los contadores de las pestañas Incidentes y Entidades.
  expect($('#vistas').textContent).toBe($('#vistas', servidor).textContent)
  expect(fichas()).toEqual(fichas(servidor))
}

const registro = await indiceRegistro()
const [primera] = registro.b
// Una palabra del nombre de la entidad del primer caso, y otra de su resumen.
const palabra = (texto: string) => texto.split(/\s+/).find((p) => p.length > 3)!.toLowerCase()
const nombre = palabra(registro.e[primera[0]][1])
const deResumen = palabra(primera[3])

beforeAll(() => abrir('/incidentes/'))

test('la búsqueda filtra sin recargar y deja la URL', async () => {
  const todas = fichas().length
  escribir($<HTMLInputElement>('#buscar'), nombre)
  await hasta(() => location.search === '?q=' + encodeURIComponent(nombre))
  expect(fichas().length).toBeGreaterThan(0)
  expect(fichas().length).toBeLessThanOrEqual(todas)
  await comoElServidor()
})

test('la búsqueda encuentra las palabras en cualquier orden', async () => {
  const q = `${nombre} ${deResumen}`
  escribir($<HTMLInputElement>('#buscar'), q)
  await hasta(() => location.search === '?q=' + encodeURIComponent(q).replaceAll('%20', '+'))
  const enOrden = fichas()
  expect(enOrden.length).toBeGreaterThan(0)
  escribir($<HTMLInputElement>('#buscar'), `${deResumen}  ${nombre}`)
  await hasta(() => location.search.startsWith('?q=' + encodeURIComponent(deResumen)))
  expect(fichas()).toEqual(enOrden)
  await comoElServidor()
})

test('los filtros llevan a su URL canónica', async () => {
  $('#borrar').click()
  await hasta(() => !location.search)
  // Los de la primera ficha, para que haya resultados.
  const anio = $('#resultados a.row time').getAttribute('datetime')!.slice(0, 4)
  const nivel = Number($('#resultados a.row .risk').className.match(/level(\d)/)![1])
  const gravedad = $<HTMLSelectElement>('#risk').options[nivel + 1].value
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = gravedad
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === `/incidentes/${anio}/gravedad-${gravedad}/`)
  expect(fichas().length).toBeGreaterThan(0)
  await comoElServidor()
})

test('el filtro por daño da la misma lista en el navegador y en el servidor', async () => {
  $('#limpiar').click()
  // El daño del primer caso del índice, para que haya resultados.
  const dano = danos.find((d) => primera[6].includes(danosConGuia[d].letra))!
  $<HTMLSelectElement>('#dano').value = dano
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === `/incidentes/dano-${dano}/`)
  const conDano = registro.b.filter((c) => c[6].includes(danosConGuia[dano].letra)).length
  expect(fichas()).toHaveLength(conDano)
  await comoElServidor()
  // Combinado con otro filtro, también.
  const anio = primera[1].slice(0, 4)
  $<HTMLSelectElement>('#year').value = anio
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === `/incidentes/${anio}/dano-${dano}/`)
  await comoElServidor()
})

test('las pestañas Con entidad y Sin entidad identificada dan lo mismo en el navegador y en el servidor', async () => {
  $('#limpiar').click()
  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/incidentes/')
  for (const destino of ['/incidentes/con-entidad/', '/incidentes/sin-entidad/']) {
    $<HTMLAnchorElement>(`#vistas a[href="${destino}"]`).click()
    await hasta(() => location.pathname === destino)
    expect($('#vistas a[aria-current]').getAttribute('href')).toBe(destino)
    const sin = destino.includes('sin-')
    // El slug de cada ficha es «entidad-fecha».
    const deGenericas = fichas().map((href) => esGenerica(href!.split('/')[2].slice(0, -11)))
    expect(deGenericas.length).toBeGreaterThan(0)
    expect(deGenericas.every((generica) => generica === sin)).toBe(true)
    await comoElServidor()
  }
})

test('al escribir con una pestaña activa se pasa a «Todos» y al pulsar otra se acota', async () => {
  $<HTMLAnchorElement>('#vistas a[href="/incidentes/sin-entidad/"]').click()
  await hasta(() => location.pathname === '/incidentes/sin-entidad/')
  escribir($<HTMLInputElement>('#buscar'), nombre)
  const q = '?q=' + encodeURIComponent(nombre)
  await hasta(() => location.pathname + location.search === '/incidentes/' + q)
  expect($('#vistas a[aria-current]').textContent).toStartWith('Todos')
  await comoElServidor()
  $<HTMLAnchorElement>('#vistas a[href^="/incidentes/con-entidad/"]').click()
  await hasta(() => location.pathname + location.search === '/incidentes/con-entidad/' + q)
  await comoElServidor()
  // Borrar la búsqueda no cambia de pestaña.
  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/incidentes/con-entidad/')
  expect($('#vistas a[aria-current]').getAttribute('href')).toBe('/incidentes/con-entidad/')
  $<HTMLAnchorElement>('#vistas a[href="/incidentes/"]').click()
  await hasta(() => location.pathname === '/incidentes/')
})

test('sin resultados propone la entidad parecida', async () => {
  $('#limpiar').click()
  // Sin una letra, para que no coincida con ningún nombre.
  const [nombreLargo] = registro.e
    .filter((e) => !esGenerica(e[0]))
    .map((e) => e[1])
    .sort((a, b) => b.length - a.length)
  const largo = nombreLargo.split(/\s+/)[0].toLowerCase()
  const mal = largo.slice(0, 2) + largo.slice(3)
  escribir($<HTMLInputElement>('#buscar'), mal)
  const sugerencia = await hasta(() => document.querySelector('#empty .sugerencia a'))
  expect(sugerencia.getAttribute('href')).toStartWith('/entidad/')
  expect(location.pathname + location.search).toBe('/incidentes/?q=' + mal)
})

test('en el móvil, al volver atrás con el cajón abierto las fichas marcan el filtro de la URL', async () => {
  const { happyDOM } = window as unknown as Window
  const { innerWidth, innerHeight } = window
  happyDOM.setViewport({ width: 390, height: 844 })
  try {
    $('#limpiar').click()
    $('#borrar').click()
    await hasta(() => location.pathname + location.search === '/incidentes/')
    $('#filtrar').click()
    expect($('#filtros').classList.contains('abierto')).toBe(true)
    const fila = $('.chips[data-campo="year"]')
    const todos = $<HTMLButtonElement>('.chip[data-valor=""]', fila)
    const anio = $<HTMLButtonElement>('.chip:not([data-valor=""])', fila)
    anio.click()
    await hasta(() => location.pathname === `/incidentes/${anio.dataset.valor}/`)
    expect(anio.getAttribute('aria-pressed')).toBe('true')

    history.back()
    await hasta(() => location.pathname === '/incidentes/' && !$<HTMLSelectElement>('#year').value)
    expect(todos.getAttribute('aria-pressed')).toBe('true')
    expect(anio.getAttribute('aria-pressed')).toBe('false')
    await comoElServidor()

    // Y la ficha del año vuelve a filtrar.
    anio.click()
    await hasta(() => location.pathname === `/incidentes/${anio.dataset.valor}/`)
  } finally {
    $('#cerrar-filtros').click()
    happyDOM.setViewport({ width: innerWidth, height: innerHeight })
  }
})

test('al volver atrás, el siguiente filtro conserva la pestaña recuperada', async () => {
  $('#limpiar').click()
  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/incidentes/')
  $<HTMLAnchorElement>('#vistas a[href^="/incidentes/con-entidad/"]').click()
  await hasta(() => location.pathname === '/incidentes/con-entidad/')
  $<HTMLAnchorElement>('#vistas a[href^="/incidentes/sin-entidad/"]').click()
  await hasta(() => location.pathname === '/incidentes/sin-entidad/')
  history.back()
  await hasta(() => $('#vistas a[aria-current]').getAttribute('href') === '/incidentes/con-entidad/')
  const anio = primera[1].slice(0, 4)
  $<HTMLSelectElement>('#year').value = anio
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === `/incidentes/${anio}/con-entidad/`)
  await comoElServidor()
  $('#limpiar').click()
  await hasta(() => location.pathname === '/incidentes/con-entidad/')
  $<HTMLAnchorElement>('#vistas a').click()
  await hasta(() => location.pathname === '/incidentes/')
})

test('la vista de entidades, y las que se repiten, dan lo mismo en el navegador y en el servidor', async () => {
  $('#limpiar').click()
  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/incidentes/')
  $<HTMLAnchorElement>('#vistas a[href^="/entidades/"]').click()
  await hasta(() => location.pathname === '/entidades/')
  expect(fichas().length).toBeGreaterThan(0)
  await comoElServidor()
  $<HTMLInputElement>('#repite').checked = true
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/entidades/reiteradas/')
  await comoElServidor()
})
