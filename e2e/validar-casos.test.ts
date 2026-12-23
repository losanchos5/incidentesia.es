import { expect, test } from 'bun:test'
// @ts-expect-error Los scripts no tienen tipos.
import { enlacesRotos, erroresDe } from '../scripts/validar-casos.mjs'

const caso = (cambios: Record<string, unknown> = {}) => ({
  ruta: 'prueba.json',
  entidad: { id: 'ficticiauno', nombre: 'Entidad Ficticia Uno', sector: 'Sector Ficticio' },
  fecha: '2026-11-10',
  revision: '2026-12-22',
  gravedad: 'Alta',
  resumen: 'Chatbot que inventa descuentos',
  titulo: 'Un chatbot ofreció descuentos que no existían',
  hechos: 'Según El País, lo dijo.',
  afectados: 'Clientes.',
  respuesta: 'Lo retiró.',
  consejo: 'Guarda capturas.',
  danos: ['invento'],
  ambito: 'minimo',
  respaldo: 'periodistica',
  fuentes: [['El País', 'https://elpais.com/x']],
  ...cambios,
})
const multa = { autoridad: 'AEPD', tipo: 'multa', estado: 'pagada', importe: 1000, pagado: 500, url: 'https://aepd.es/x' }

// Los casos llegan en propuestas de desconocidos: lo que pasa el validador acaba publicado.
test('el caso de referencia es válido', () => {
  expect(erroresDe([caso({ sancion: multa }), caso({ fecha: '2026-11-11', sancion: { ...multa, tipo: 'cautelar', estado: null } })])).toEqual([])
  expect(erroresDe([caso({ cambios: [['2026-11-10', 'Anula la multa.'], ['2026-12-22', 'Recurre la sentencia.']] })])).toEqual([])
})

test.each([
  ['una fuente con usuario y contraseña', { fuentes: [['X', 'https://banco.es@malo.test/']] }, 'fuente no válida'],
  ['una fuente sin https', { fuentes: [['X', 'http://elpais.com/x']] }, 'fuente no válida'],
  ['una sanción con usuario en la dirección', { sancion: { ...multa, url: 'https://a:b@aepd.es/' } }, 'sancion.url'],
  ['una multa sin importe', { sancion: { ...multa, importe: undefined, pagado: null } }, 'sancion.importe'],
  ['una multa sin estado', { sancion: { ...multa, estado: undefined } }, 'sancion.estado'],
  ['un estado en una sanción que no es multa', { sancion: { ...multa, tipo: 'apercibimiento' } }, 'sancion.estado'],
  ['un importe con decimales', { sancion: { ...multa, importe: 1000.5 } }, 'sancion.importe'],
  ['un pagado con decimales', { sancion: { ...multa, pagado: 500.5 } }, 'sancion.pagado'],
  ['una fecha que es una lista', { fecha: ['2026-11-10'] }, 'fecha no válida'],
  ['el título de una fuente que no es texto', { fuentes: [[['El País'], 'https://elpais.com/x']] }, 'fuente no válida'],
  ['un caso sin respaldo', { respaldo: undefined }, 'respaldo no válido'],
  ['un caso sin revisión', { revision: undefined }, 'revision no válida'],
  ['los daños como texto', { danos: 'invento' }, 'danos no válidos'],
  ['gran_empresa distinto de 0 y 1', { entidad: { ...caso().entidad, gran_empresa: 2 } }, 'gran_empresa'],
  ['un cambio anterior a la publicación', { cambios: [['2026-11-09', 'Anula la multa.']] }, 'cambios no válidos'],
  ['un cambio posterior a la revisión', { cambios: [['2026-12-23', 'Anula la multa.']] }, 'cambios no válidos'],
  ['dos cambios el mismo día', { cambios: [['2026-12-01', 'Anula la multa.'], ['2026-12-01', 'Recurre.']] }, 'cambios no válidos'],
  ['una nota sin punto final', { cambios: [['2026-12-01', 'Anula la multa']] }, 'cambios no válidos'],
  ['los cambios como texto', { cambios: 'Anula la multa.' }, 'cambios no válidos'],
  ['una lista de cambios vacía', { cambios: [] }, 'cambios no válidos'],
  ['un cambio que no es un par', { cambios: [null] }, 'cambios no válidos'],
  ['un texto con caracteres de control', { hechos: 'Línea\u001b[2J oculta' }, 'caracteres de control'],
  ['un texto con caracteres invisibles', { hechos: 'Según El País,\u200b no.' }, 'caracteres de control'],
])('rechaza %s', (_, cambios, mensaje) => {
  expect(erroresDe([caso(cambios)]).join('\n')).toContain(mensaje)
})

// Las direcciones internas se rechazan antes de pedir nada: la prueba no necesita red.
test('--enlaces no pide direcciones de la red interna', async () => {
  const internas = [
    'https://127.0.0.1/', 'https://localhost/x', 'https://10.0.0.5/', 'https://169.254.169.254/latest', 'https://192.168.1.1/',
    'https://[::1]/', 'https://[::ffff:7f00:1]/', 'https://impresora.local/', 'https://metadatos.internal/', 'https://2130706433/',
  ]
  const rotos: string[] = await enlacesRotos([caso({ fuentes: internas.map((url) => ['X', url]) })])
  expect(rotos).toHaveLength(internas.length)
  expect(rotos.every((r) => r.startsWith('interna '))).toBe(true)
})
