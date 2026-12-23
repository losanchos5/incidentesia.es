import { beforeAll, expect, test } from 'bun:test'
import { esGenerica } from '../src/data/registro'
import { $, abrir, delServidor, escribir, hasta, indiceRegistro } from './navegador'

const { e, b } = await indiceRegistro()
const generico = b.find((c) => esGenerica(e[c[0]][0]) && c[6])
const href = (c: (typeof b)[number]) => `/incidente/${e[c[0]][0]}-${c[1]}/`
const palabra = (c: (typeof b)[number]) => e[c[0]][1].split(/\s+/).find((p) => p.length > 3)!.toLowerCase()

beforeAll(() => abrir('/incidentes/'))

// Servidor y navegador pintan la fila con el mismo marcado: se comprueban los dos.
async function enAmbos(caso: (typeof b)[number], comprobar: (fila: Element) => void) {
  const fila = (raiz: ParentNode) => raiz.querySelector(`#resultados a.row[href="${href(caso)}"]`)!
  comprobar(fila(await delServidor('/incidentes/')))
  escribir($<HTMLInputElement>('#buscar'), palabra(caso))
  await hasta(() => location.search !== '' && document.querySelector(`a.row[href="${href(caso)}"]`))
  comprobar(fila(document))
}

test.if(!!generico)('un caso sin entidad identificada muestra el icono de su daño y no una inicial', async () => {
  const trazos: (string | null | undefined)[] = []
  await enAmbos(generico!, (fila) => {
    expect(fila.querySelector('img')).toBeNull()
    expect(fila.querySelector('svg.logo-inicial text')).toBeNull()
    trazos.push(fila.querySelector('svg.logo-inicial path')?.getAttribute('d'))
  })
  // El servidor y el navegador eligen el mismo daño, el primero en el orden canónico.
  expect(trazos[0]).toBeTruthy()
  expect(trazos[1]).toBe(trazos[0])
})
