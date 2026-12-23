import { Database } from 'bun:sqlite'
import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
// @ts-expect-error Los scripts no tienen tipos.
import { generarSql } from '../scripts/casos-a-sql.mjs'

const esquema = ['0001_esquema', '0002_respaldo'].map((m) => readFileSync(`migrations/${m}.sql`, 'utf8')).join('\n')

const caso = (cambios: Record<string, unknown> = {}) => ({
  ruta: 'prueba.json',
  entidad: { id: 'ficticiauno', nombre: "Entidad Ficticia O'Uno", sector: 'Sector Ficticio' },
  fecha: '2026-11-10',
  revision: '2026-12-22',
  gravedad: 'Alta',
  resumen: 'Chatbot que inventa descuentos',
  titulo: 'Un chatbot ofreció descuentos que no existían',
  hechos: "Según El País, dijo «sí» a 'todo'.",
  afectados: 'Clientes.',
  respuesta: 'Lo retiró.',
  consejo: 'Guarda capturas.',
  danos: ['invento'],
  ambito: 'minimo',
  respaldo: 'periodistica',
  fuentes: [['El País', 'https://elpais.com/x']],
  ...cambios,
})

test('las comillas de los textos llegan intactas a la base de datos', () => {
  const db = new Database(':memory:')
  db.run(esquema)
  db.run(generarSql([caso()]))
  expect(db.query('SELECT nombre FROM entidades').get()).toEqual({ nombre: "Entidad Ficticia O'Uno" })
  expect(db.query('SELECT hechos, respaldo FROM incidentes').get()).toEqual({ hechos: "Según El País, dijo «sí» a 'todo'.", respaldo: 'periodistica' })
})

test('el mismo caso da siempre el mismo SQL, sea cual sea el orden de entrada', () => {
  const otro = caso({ entidad: { id: 'ficticiados', nombre: 'Entidad Ficticia Dos', sector: 'Sector Ficticio' }, fecha: '2026-01-02' })
  expect(generarSql([caso(), otro])).toBe(generarSql([otro, caso()]))
})

test('rechaza los casos con errores en vez de generar SQL', () => {
  expect(() => generarSql([caso({ gravedad: 'Enorme' })])).toThrow('gravedad no válida')
})

test('aborta diciendo qué entidad tiene datos distintos en dos casos', () => {
  const distinta = caso({
    fecha: '2026-12-01',
    entidad: { id: 'ficticiauno', nombre: "Entidad Ficticia O'Uno", sector: 'Otro Sector Ficticio' },
  })
  expect(() => generarSql([caso(), distinta])).toThrow('entidad ficticiauno')
})

// D1 solo corre una migración una vez: el registro se reemplaza entero, no se retoca.
const volcado = (db: Database) =>
  ['entidades', 'sistemas', 'incidentes', 'sanciones', 'fuentes'].map((t) => db.query(`SELECT * FROM ${t} ORDER BY 1, 2, 3`).all())

test('reaplicar el registro con un caso cambiado y otro quitado deja la base como si fuera nueva', () => {
  const entidadDos = { id: 'ficticiados', nombre: 'Entidad Ficticia Dos', sector: 'Sector Ficticio' }
  const viejos = [
    caso({ sistema: { id: 'sistemaficticio', nombre: 'Sistema Ficticio' }, sancion: { autoridad: 'Autoridad Ficticia', tipo: 'multa', estado: 'recurrida', importe: 100 } }),
    caso({ entidad: entidadDos, fecha: '2026-01-02', fuentes: [['Fuente Ficticia', 'https://ejemplo.test/dos']] }),
  ]
  // Cambia el título del primero y desaparecen el segundo, el sistema y la sanción.
  const nuevos = [caso({ titulo: 'Título ficticio corregido' })]

  const reaplicada = new Database(':memory:')
  reaplicada.run('PRAGMA foreign_keys = ON')
  reaplicada.run(esquema)
  reaplicada.run(generarSql(viejos))
  reaplicada.run(generarSql(nuevos))
  const nueva = new Database(':memory:')
  nueva.run(esquema)
  nueva.run(generarSql(nuevos))

  expect(volcado(reaplicada)).toEqual(volcado(nueva))
  expect(reaplicada.query('SELECT titulo FROM incidentes').all()).toEqual([{ titulo: 'Título ficticio corregido' }])
})
