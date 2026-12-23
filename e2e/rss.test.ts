import { expect, mock, test } from 'bun:test'

const ficha = (slug: string, revision: string) => ({
  slug,
  titulo: `Título de ${slug}`,
  nombre: 'Entidad Ficticia',
  sector: 'Sector',
  gravedad: 'Alta',
  resumen: 'Resumen',
  tipo: 'incidente',
  fecha: '2026-11-10',
  revisar: null,
  revision,
  cambios: [['2026-12-01', 'Anula la multa & <recurre>.']],
})
mock.module('virtual:registro-estatico', () => ({
  incidentes: [ficha('con-novedad-2026-11-10', '2026-12-01'), ficha('revisada-despues-2026-11-10', '2026-12-10')],
}))
const { GET } = await import('../src/pages/rss.xml.ts')
const xml = await (await GET({ site: new URL('https://incidentesia.es') } as never)).text()
const entrada = (slug: string) => xml.split('<item>').find((i) => i.includes(`/incidente/${slug}/`))!

// Un cambio del día de la revisión debe llegar como novedad: sin guid propio, los lectores no lo mostrarían.
test('un cambio del día de la revisión es una novedad con su propio guid', () => {
  const item = entrada('con-novedad-2026-11-10')
  const url = 'https://incidentesia.es/incidente/con-novedad-2026-11-10/#cambio-2026-12-01'
  expect(item).toContain('<title>Actualización: Título de con-novedad-2026-11-10</title>')
  expect(item).toContain(`<guid isPermaLink="true">${url}</guid>`)
  expect(item).toContain('<description>Anula la multa &amp; &lt;recurre&gt;. Entidad Ficticia')
})

test('una revisión posterior al último cambio devuelve el guid a la ficha', () => {
  const item = entrada('revisada-despues-2026-11-10')
  expect(item).toContain('<title>Título de revisada-despues-2026-11-10</title>')
  expect(item).toContain('<guid isPermaLink="true">https://incidentesia.es/incidente/revisada-despues-2026-11-10/</guid>')
  expect(item).not.toContain('Anula')
})
