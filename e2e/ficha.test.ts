import { beforeAll, expect, test } from 'bun:test'
import { esGenerica } from '../src/data/registro'
import { $, abrir, hasta, indiceRegistro } from './navegador'

const { e, b } = await indiceRegistro()
// Una entidad con ficha propia: las genéricas no ofrecen ni la carta ni el botón.
const [entidadIdx, dia] = b.find(([i]) => !esGenerica(e[i][0]))!
const [id] = e[entidadIdx]
const generica = e.find(([i]) => esGenerica(i))

beforeAll(() => abrir(`/incidente/${id}-${dia}/`))

test('copia la solicitud sobre decisiones automatizadas', async () => {
  const boton = $('[data-copiar="solicitud"]')
  expect(boton.hidden).toBe(false)
  boton.click()
  await hasta(() => boton.textContent === 'Texto copiado')
  expect($('#estado-copia').textContent).toBe('Texto copiado.')
  expect(await navigator.clipboard.readText()).toBe($('#solicitud').textContent!)
  expect($('#solicitud').textContent).toContain('15.1.h')
  expect($('#solicitud').textContent).not.toContain('artículo 86')
})

test('marca la entidad como tuya', () => {
  const boton = $(`[data-mia="${id}"]`)
  boton.click()
  expect(boton.getAttribute('aria-pressed')).toBe('true')
  expect(localStorage.getItem('mis-entidades')).toBe(JSON.stringify([id]))
  expect($('#ver-mias').hidden).toBe(false)
  boton.click()
  expect(boton.getAttribute('aria-pressed')).toBe('false')
  expect(localStorage.getItem('mis-entidades')).toBeNull()
})

test.if(!!generica)('la página de una entidad genérica no ofrece carta ni botón de «mis entidades»', async () => {
  await abrir(`/entidad/${generica![0]}/`)
  expect(document.querySelector('#preguntar, [data-mia]')).toBeNull()
  expect($('h1').textContent).not.toContain('Historial de')
})
