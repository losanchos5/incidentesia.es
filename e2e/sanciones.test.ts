import { expect, test } from 'bun:test'
import { type EstadoMulta, totalesMultas } from '../src/data/registro'

const multa = (importe: number, estado: EstadoMulta | null, autoridad = 'AEPD') => ({ importe, estado, autoridad })

test('una multa recurrida, suspendida o con recurso anunciado nunca suma como pagada o confirmada', () => {
  const t = totalesMultas([
    multa(100, 'pagada'),
    multa(200, 'confirmada'),
    multa(1000, 'recurrida'),
    multa(2000, 'suspendida'),
    multa(4000, 'anunciada'),
    multa(8, 'noconsta'),
  ])
  expect(t.firmes).toEqual({ n: 2, importe: 300 })
  expect(t.discutidas).toEqual({ n: 3, importe: 7000 })
  expect(t.sinConstancia).toEqual({ n: 1, importe: 8 })
  // Los tres grupos suman el total: ninguna multa se cuenta dos veces ni se pierde.
  expect(t).toMatchObject({ n: 6, importe: 7308 })
})

test('una multa de la Comisión Europea no suma en ningún total ni en el número de multas', () => {
  const t = totalesMultas([multa(100, 'pagada'), multa(1_910_000_000, 'anunciada', 'Comisión Europea')])
  expect(t).toMatchObject({ n: 1, importe: 100, discutidas: { n: 0, importe: 0 } })
})
