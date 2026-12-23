// Convierte los casos de datos/casos/*.json en el SQL que reemplaza por completo el registro. Aborta si algún caso no valida.
// El resultado es determinista: mismo JSON, mismo SQL.
import { erroresDe } from './validar-casos.mjs'

const texto = (v) => (v == null ? 'NULL' : "'" + String(v).replaceAll("'", "''") + "'")
const numero = (v) => (v == null ? 'NULL' : String(Number(v)))
const unico = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

const columnasEntidad = ['sector', 'ibex35', 'gran_empresa', 'publica', 'participacion_publica', 'privacidad']
const columnasSistema = ['proveedor', 'descripcion']

/** Un valor por id: si dos casos dan datos distintos de la misma entidad o sistema, aborta diciendo cuál. */
// `libres` son columnas que pueden diferir entre casos: gana la del primero (los archivos se leen en orden).
function agrupar(casos, campo, columnas, relleno, libres = []) {
  const mapa = new Map()
  for (const c of casos) {
    const v = c[campo]
    if (!v) continue
    const actual = { id: v.id, nombre: v.nombre, ...Object.fromEntries(columnas.map((k) => [k, v[k] ?? relleno[k] ?? null])) }
    const previo = mapa.get(v.id)
    const sinLibres = (o) => JSON.stringify({ ...o, ...Object.fromEntries(libres.map((k) => [k, 0])) })
    if (previo && sinLibres(previo.valor) !== sinLibres(actual))
      throw new Error(`${campo} ${v.id} tiene datos distintos en ${previo.ruta} y en ${c.ruta}`)
    mapa.set(v.id, { valor: actual, ruta: c.ruta })
  }
  return [...mapa.values()].map((e) => e.valor).sort((a, b) => unico(a.id, b.id))
}

export function generarSql(casos) {
  const errores = erroresDe(casos)
  if (errores.length) throw new Error('Casos no válidos:\n' + errores.join('\n'))
  const entidades = agrupar(casos, 'entidad', columnasEntidad, { gran_empresa: 0 })
  const sistemas = agrupar(casos, 'sistema', columnasSistema, { descripcion: '' }, ['descripcion'])
  const ordenados = [...casos].sort((a, b) => unico(a.fecha, b.fecha) || unico(a.entidad.id, b.entidad.id))
  // Reemplazo completo: primero las tablas que dependen de otras, para respetar las claves ajenas.
  const sql = ['-- Generado por scripts/datos.mjs a partir de datos/casos/*.json. No lo edites.']
  for (const tabla of ['fuentes', 'sanciones', 'incidentes', 'sistemas', 'entidades']) sql.push('DELETE FROM ' + tabla + ';')
  for (const e of entidades)
    sql.push(
      `INSERT INTO entidades (id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad) VALUES (${[
        texto(e.id), texto(e.nombre), texto(e.sector), texto(e.ibex35), numero(e.gran_empresa), texto(e.publica), texto(e.participacion_publica), texto(e.privacidad),
      ].join(', ')});`,
    )
  for (const s of sistemas)
    sql.push(`INSERT INTO sistemas (id, nombre, proveedor, descripcion) VALUES (${[texto(s.id), texto(s.nombre), texto(s.proveedor), texto(s.descripcion)].join(', ')});`)
  for (const c of ordenados)
    sql.push(
      `INSERT INTO incidentes (entidad, fecha, tipo, gravedad, resumen, titulo, hechos, afectados, respuesta, consejo, revision, revisar, danos, ocurrido, sistema, supuesto, ambito, dudosa_ia, respaldo) VALUES (${[
        texto(c.entidad.id), texto(c.fecha), texto(c.tipo ?? 'incidente'), texto(c.gravedad), texto(c.resumen), texto(c.titulo), texto(c.hechos), texto(c.afectados), texto(c.respuesta), texto(c.consejo),
        texto(c.revision), texto(c.revisar), texto(c.danos.join(',')), texto(c.ocurrido), texto(c.sistema?.id), texto(c.supuesto), texto(c.ambito), numero(c.dudosa_ia ?? 0), texto(c.respaldo),
      ].join(', ')});`,
    )
  for (const c of ordenados) {
    const s = c.sancion
    if (s)
      sql.push(
        `INSERT INTO sanciones (entidad, fecha, autoridad, tipo, estado, importe, pagado, nota, expediente, url) VALUES (${[
          texto(c.entidad.id), texto(c.fecha), texto(s.autoridad), texto(s.tipo), texto(s.estado), numero(s.importe), numero(s.pagado), texto(s.nota), texto(s.expediente), texto(s.url),
        ].join(', ')});`,
      )
  }
  for (const c of ordenados)
    c.fuentes.forEach(([titulo, url], orden) =>
      sql.push(`INSERT INTO fuentes (entidad, fecha, orden, titulo, url) VALUES (${[texto(c.entidad.id), texto(c.fecha), orden, texto(titulo), texto(url)].join(', ')});`),
    )
  return sql.join('\n') + '\n'
}
