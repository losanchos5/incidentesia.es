import { afterEach, expect, spyOn, test } from 'bun:test'
import { esPersona } from '../src/data/turnstile'

const respuesta = (cuerpo: object) => new Response(JSON.stringify(cuerpo))
const secretoDePrueba = '1x0000000000000000000000000000000AA'
let envio: ReturnType<typeof spyOn>
afterEach(() => envio.mockRestore())

// El secreto de prueba da por buena cualquier comprobación: nunca puede salir por el nombre de la petición.
test('el nombre de la petición no cambia el secreto', async () => {
  envio = spyOn(globalThis, 'fetch').mockResolvedValue(respuesta({ success: true, hostname: 'localhost' }))
  expect(await esPersona('codigo', 'localhost', 'secreto-real')).toBe(true)
  expect(JSON.parse(envio.mock.calls[0][1].body).secret).toBe('secreto-real')
})

test('rechaza un código obtenido en otra web', async () => {
  envio = spyOn(globalThis, 'fetch').mockResolvedValue(respuesta({ success: true, hostname: 'otra.example' }))
  expect(await esPersona('codigo', 'incidentesia.es', 'secreto-real')).toBe(false)
})

test('con el secreto «local» usa el de prueba', async () => {
  envio = spyOn(globalThis, 'fetch').mockResolvedValue(respuesta({ success: true, hostname: 'example.com' }))
  expect(await esPersona('codigo', 'localhost', 'local')).toBe(true)
  expect(JSON.parse(envio.mock.calls[0][1].body).secret).toBe(secretoDePrueba)
})
