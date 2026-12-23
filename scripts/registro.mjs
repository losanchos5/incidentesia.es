import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { generarSql } from './casos-a-sql.mjs'
import { leerCasos } from './validar-casos.mjs'

const consultas = [
  'SELECT b.*, e.nombre FROM incidentes b JOIN entidades e ON e.id = b.entidad ORDER BY b.fecha DESC, b.rowid DESC',
  'SELECT id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad FROM entidades ORDER BY id',
  'SELECT entidad, fecha, titulo, url FROM fuentes ORDER BY entidad, fecha, orden',
  'SELECT id, nombre, proveedor, descripcion FROM sistemas ORDER BY id',
  'SELECT * FROM sanciones ORDER BY fecha DESC, entidad',
]

/** Los datos son abiertos y se versionan como JSON: el registro sale del esquema de `migrations/` más los casos, sin archivos generados. */
export function leerRegistro() {
  const db = new DatabaseSync(':memory:')
  for (const archivo of readdirSync('migrations')
    .filter((file) => file.endsWith('.sql') && !file.startsWith('9999_registro_'))
    .sort())
    db.exec(readFileSync('migrations/' + archivo, 'utf8'))
  try {
    db.exec(generarSql(leerCasos()))
    const [incidentes, entidades, fuentes, sistemas, sanciones] = consultas.map((sql) =>
      db.prepare(sql).all(),
    )
    return {
      incidentes,
      entidades,
      fuentes,
      sistemas,
      sanciones,
      historial: Map.groupBy(incidentes, (b) => b.entidad),
    }
  } finally {
    db.close()
  }
}
