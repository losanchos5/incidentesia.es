import { expect, test } from 'bun:test'
import { celda } from '../src/data/csv'

// Un título o un resumen salen de propuestas ajenas: en una hoja de cálculo, `=` abriría una fórmula.
test('una celda que parece una fórmula se neutraliza', () => {
  for (const peligrosa of ['=HYPERLINK("http://x")', '+1', '-1', '@SUMA(A1)', '\tx', '\rx'])
    expect(celda(peligrosa)).toBe('"\'' + peligrosa.replaceAll('"', '""') + '"')
})

test('un texto normal solo se entrecomilla', () => {
  expect(celda('dijo "sí", y se fue\nya')).toBe('"dijo ""sí"", y se fue\nya"')
  expect(celda(null)).toBe('""')
})
