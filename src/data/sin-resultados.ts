import { ruta, type Filtros, type Vista } from './filtros.ts'
import { parecidos } from './parecidos.ts'

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])

/**
 * Lo que se muestra cuando una búsqueda no encuentra nada. Lo usan la página, la respuesta parcial y
 * el buscador del navegador. `sinFiltros` es el número de casos que hay al quitar los filtros.
 */
export function sinResultados(
  vista: Vista,
  { q, anio, gravedad, dano, sector, reiteradas, grupo }: Filtros,
  lista: { id: string; nombre: string }[],
  sinFiltros: number,
) {
  const filtrada = !!(anio || gravedad || dano || sector || reiteradas || grupo)
  const sugeridas = q && !sinFiltros ? parecidos(q, lista) : []
  const enlaces = sugeridas.map((e) => `<a href="/entidad/${e.id}/">${esc(e.nombre)}</a>`)
  const texto =
    enlaces.length > 1 ? `${enlaces.slice(0, -1).join(', ')} o ${enlaces.at(-1)}` : (enlaces[0] ?? '')
  const titular = q
    ? `No tenemos ningún caso documentado con «${esc(q)}»${filtrada ? ' y estos filtros' : ''}`
    : 'No tenemos ningún caso documentado con estos filtros'
  return (
    `<div id="empty"><p class="titular">${titular}</p>` +
    (texto ? `<p class="sugerencia">Entidades parecidas: ${texto}.</p>` : '') +
    (q && filtrada && sinFiltros
      ? `<p class="sugerencia"><a href="${esc(ruta(vista, { q }))}">Quitar los filtros</a> y ver ${sinFiltros === 1 ? '1 caso' : sinFiltros + ' casos'}</p>`
      : '') +
    '<p>Eso no significa que no haya ocurrido: solo recogemos los casos que hemos podido documentar. ' +
    'Si conoces una fuente o te ha ocurrido a ti, puedes <a href="/avisar/">comunicarlo</a>.</p>' +
    `<p><a href="${ruta(vista)}">Ver todo el registro</a></p></div>`
  )
}
