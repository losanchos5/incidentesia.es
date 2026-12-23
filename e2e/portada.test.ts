import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, escribir, hasta, indiceRegistro } from './navegador'

beforeAll(() => abrir('/'))

test('elegir un año sin escribir abre el listado en la pestaña de la portada', () => {
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const anio = $<HTMLSelectElement>('#year').options[1].value
  $<HTMLSelectElement>('#year').value = anio
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  expect(ir).toHaveBeenCalledWith(`/incidentes/${anio}/con-entidad/`)
  ir.mockRestore()
  $<HTMLSelectElement>('#year').value = ''
})

test('escribir solo espacios no cambia la pestaña de la portada', async () => {
  const accion = () => new URL($<HTMLFormElement>('#buscador').action).pathname
  escribir($<HTMLInputElement>('#buscar'), ' ')
  await hasta(() => accion() === '/incidentes/con-entidad/')
  $('#borrar').click()
  await Bun.sleep(50)
  expect(location.pathname).toBe('/')
  expect(accion()).toBe('/incidentes/con-entidad/')
})

test('el buscador abre el listado con los filtros en la URL canónica', () => {
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const anio = $<HTMLSelectElement>('#year').options[1].value
  // Escribe como una persona: el evento «input» también quita la pestaña de la portada.
  escribir($<HTMLInputElement>('#buscar'), '  Chatbot ')
  $<HTMLSelectElement>('#year').value = anio
  $<HTMLSelectElement>('#risk').value = 'alta'
  $<HTMLSelectElement>('#dano').value = 'estafa'
  $<HTMLFormElement>('#buscador').requestSubmit()
  expect(ir).toHaveBeenCalledWith(`/incidentes/${anio}/gravedad-alta/dano-estafa/?q=Chatbot`)
  ir.mockRestore()
})

const filas = () =>
  [...document.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))

test('al escribir filtra la lista y cambia la URL; al borrar o volver repone la portada', async () => {
  const { e, b } = await indiceRegistro()
  const buscado = e[b[0][0]][1].split(/\s+/).find((p) => p.length > 3)!.toLowerCase()
  const buscar = $<HTMLInputElement>('#buscar')
  const ultimas = filas()
  const vistas = $('#vistas').textContent
  const activa = () => $('#vistas a[aria-current]').getAttribute('href')
  const pestana = activa()
  const titulo = document.title
  const comoAlPrincipio = () => {
    expect(filas()).toEqual(ultimas)
    expect($('#vistas').textContent).toBe(vistas)
    expect(activa()).toBe(pestana)
    expect(document.title).toBe(titulo)
    expect($('.todas').hidden).toBe(false)
  }
  buscar.value = ''
  $<HTMLSelectElement>('#year').value = ''
  $<HTMLSelectElement>('#risk').value = ''
  $<HTMLSelectElement>('#dano').value = ''

  escribir(buscar, buscado)
  await hasta(() => location.pathname + location.search === '/incidentes/?q=' + buscado)
  expect(filas().length).toBeGreaterThan(0)
  expect($('.todas').hidden).toBe(true)
  // Con texto se busca en todos los casos.
  expect(activa()).toBe('/incidentes/?q=' + buscado)

  $('#borrar').click()
  await hasta(() => location.pathname + location.search === '/')
  comoAlPrincipio()
  // Repuesta la portada, elegir un año vuelve a llevar a su pestaña.
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  const anio = $<HTMLSelectElement>('#year').options[1].value
  $<HTMLSelectElement>('#year').value = anio
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  expect(ir).toHaveBeenCalledWith(`/incidentes/${anio}/con-entidad/`)
  ir.mockRestore()
  $<HTMLSelectElement>('#year').value = ''

  escribir(buscar, buscado)
  await hasta(() => location.search === '?q=' + buscado)
  history.back()
  await hasta(() => location.pathname === '/' && !buscar.value)
  comoAlPrincipio()
})
