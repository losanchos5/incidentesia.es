// Valida los casos de datos/casos/*.json, los convierte en una migración de D1 y la aplica a la base local o, con --remoto, a la de producción.
// El registro se reemplaza entero. La migración se llama 9999_registro_<hash>.sql: mismo contenido, mismo nombre y no se reaplica; contenido distinto, se aplica entera (también uno anterior).
// En producción también publica el índice, los detalles y la versión en KV para evitar consultas a D1 en runtime.
import { createHash } from 'node:crypto'
import { mkdtempSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { generarSql } from './casos-a-sql.mjs'
import { ejecutarCf, lanzarCf } from './cf.mjs'
import { config } from './config.mjs'
import { leerRegistro } from './registro.mjs'
import { leerCasos } from './validar-casos.mjs'

const remoto = process.argv.includes('--remoto')
const lugar = remoto ? [] : ['--local']
let sql
try {
  sql = generarSql(leerCasos())
} catch (error) {
  console.error('✗ ' + error.message)
  process.exit(1)
}
const nombre = '9999_registro_' + createHash('sha256').update(sql).digest('hex').slice(0, 8) + '.sql'
for (const archivo of readdirSync('migrations').filter((f) => f.startsWith('9999_registro_') && f !== nombre))
  unlinkSync('migrations/' + archivo)
// D1 apunta el nombre después de ejecutar: esta línea borra los anteriores y un contenido que ya se aplicó vuelve a aplicarse.
writeFileSync('migrations/' + nombre, "DELETE FROM d1_migrations WHERE name LIKE '9999_registro_%';\n" + sql)

console.log('Base de datos ' + (remoto ? 'de producción' : 'local'))
const { status, error } = lanzarCf(['d1', 'migrations', 'apply', config.baseDatos, ...lugar], {
  stdio: 'inherit',
})
if (error) console.error(error.message)
const estado = status ?? 1
process.exitCode = estado

if (remoto && estado === 0 && config.namespace) {
  const sql = "SELECT id || ' ' || applied_at version FROM d1_migrations ORDER BY id DESC LIMIT 1"
  const salida = ejecutarCf(['d1', 'query', config.baseDatos, '--sql=' + sql], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const version = JSON.parse(salida)[0]?.results?.[0]?.version
  if (!version) throw new Error('No se pudo leer la versión de d1_migrations')
  const { incidentes, entidades, fuentes } = leerRegistro()
  const slug = (b) => b.entidad + '-' + b.fecha
  const indice = {
    v: version,
    e: entidades.map((e) => [
      e.id,
      e.nombre,
      e.sector,
      e.ibex35,
      e.gran_empresa,
      e.publica,
      e.participacion_publica,
    ]),
    b: incidentes.map((b) => [
      b.entidad,
      b.fecha,
      b.gravedad,
      b.resumen,
      b.titulo,
      b.afectados,
      b.revision,
      b.revisar,
      b.tipo,
      b.danos,
      b.dudosa_ia,
    ]),
  }
  const detalle = {
    v: version,
    b: incidentes.map((b) => [slug(b), b.hechos, b.respuesta, b.consejo, b.respaldo]),
    f: fuentes.map((f) => [slug(f), f.titulo, f.url]),
  }
  const carpeta = mkdtempSync(join(tmpdir(), 'incidentes-kv-'))
  try {
    const subir = (clave, contenido) => {
      const ruta = join(carpeta, clave.replace(/[^a-z0-9_-]/gi, '_') + '.json')
      writeFileSync(ruta, contenido)
      ejecutarCf(['kv', 'keys', 'put', clave, '--namespace-id', config.namespace, '--file', ruta], {
        stdio: 'inherit',
      })
    }
    subir('datos-i:' + version, JSON.stringify(indice))
    subir('datos-d:' + version, JSON.stringify(detalle))
    ejecutarCf(
      ['kv', 'keys', 'put', 'datos-version', '--namespace-id', config.namespace, '--body', version],
      { stdio: 'inherit' },
    )
    console.log('Copia publicada en KV: ' + version)
  } finally {
    rmSync(carpeta, { recursive: true, force: true })
  }
}
