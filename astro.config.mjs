import { createHash } from 'node:crypto'
import { existsSync, readdirSync } from 'node:fs'
import { estilos } from './scripts/estilos.mjs'
import { leerRegistro } from './scripts/registro.mjs'
import { defineConfig, passthroughImageService } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import { codigoTransiciones } from './src/data/transiciones.ts'
import { normalizar } from './src/data/busqueda.ts'
import { codigoDanos, leerDanos } from './src/data/guias.ts'
import { gravedades } from './src/data/registro.ts'
import { sitio } from './src/data/sitio.ts'

const hashTransiciones = 'sha256-' + createHash('sha256').update(codigoTransiciones).digest('base64')

// Expone el registro en compilación solo para páginas prerenderizadas (fichas, entidades, sitemap, RSS y
// el índice estático del buscador): 0 bytes añadidos al Worker en runtime.
function registroEstaticoPlugin() {
  const id = 'virtual:registro-estatico'
  const resuelto = '\0' + id
  let cache
  return {
    name: 'registro-estatico',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      if (!cache) {
        const {
          incidentes: incidentesRaw,
          entidades: entidadesRaw,
          fuentes: fuentesRaw,
          sistemas,
          sanciones,
        } = leerRegistro()
        const sancionPorSlug = new Map(sanciones.map((s) => [s.entidad + '-' + s.fecha, s]))
        const datosEntidad = new Map(entidadesRaw.map((e) => [e.id, e]))
        const fuentesPorSlug = new Map()
        for (const f of fuentesRaw) {
          const k = f.entidad + '-' + f.fecha
          let lista = fuentesPorSlug.get(k)
          if (!lista) fuentesPorSlug.set(k, (lista = []))
          lista.push([f.titulo, f.url])
        }
        const incidentes = incidentesRaw.map((b) => {
          const e = datosEntidad.get(b.entidad)
          const s = b.entidad + '-' + b.fecha
          return {
            entidad: b.entidad,
            nombre: e.nombre,
            sector: e.sector,
            ibex35: e.ibex35,
            gran_empresa: e.gran_empresa,
            publica: e.publica,
            participacion_publica: e.participacion_publica,
            fecha: b.fecha,
            fechaMs: Date.parse(b.fecha),
            tipo: b.tipo,
            gravedad: b.gravedad,
            respaldo: b.respaldo,
            resumen: b.resumen,
            titulo: b.titulo,
            hechos: b.hechos,
            afectados: b.afectados,
            respuesta: b.respuesta,
            consejo: b.consejo,
            revision: b.revision,
            revisar: b.revisar,
            danos: leerDanos(b.danos),
            ocurrido: b.ocurrido,
            sistema: b.sistema,
            supuesto: b.supuesto,
            ambito: b.ambito,
            dudosa_ia: b.dudosa_ia,
            privacidad: e.privacidad,
            sancion: sancionPorSlug.get(s) ?? null,
            slug: s,
            fuentes: fuentesPorSlug.get(s) ?? [],
            cambios: b.cambios,
          }
        })
        const indiceEntidad = new Map(entidadesRaw.map((e, i) => [e.id, i]))
        const registroCliente = {
          e: entidadesRaw.map((e) => [
            e.id,
            e.nombre,
            e.ibex35,
            e.gran_empresa,
            e.publica,
            e.participacion_publica,
            e.sector,
            logos.has(e.id) ? 1 : 0,
          ]),
          b: incidentes.map((b) => [
            indiceEntidad.get(b.entidad),
            b.fecha,
            gravedades.indexOf(b.gravedad),
            b.resumen,
            normalizar(b.afectados + ' ' + b.titulo),
            b.revisar ? 1 : 0,
            codigoDanos(b.danos),
            (b.tipo === 'prueba' ? 1 : 0) + (b.dudosa_ia ? 2 : 0),
          ]),
        }
        cache = `export const incidentes = ${JSON.stringify(incidentes)};\nexport const entidades = ${JSON.stringify(entidadesRaw)};\nexport const sistemas = ${JSON.stringify(sistemas)};\nexport const registroCliente = ${JSON.stringify(registroCliente)};`
      }
      return cache
    },
  }
}

// Entidades con icono en public/logos. Sin icono, las listas dibujan la inicial del nombre.
const logos = new Set(
  existsSync('public/logos')
    ? readdirSync('public/logos')
        .filter((f) => f.endsWith('.png'))
        .map((f) => f.slice(0, -4))
    : [],
)
function logosPlugin() {
  const id = 'virtual:logos'
  return {
    name: 'logos',
    resolveId: (origen) => (origen === id ? '\0' + id : undefined),
    load: (origen) => (origen === '\0' + id ? `export const logos = ${JSON.stringify([...logos])};` : undefined),
  }
}

// Evita el helper __vitePreload (~1,8 KB) en import() dinámicos del cliente (solo cargan JS puro).
function sinModulePreloadPlugin() {
  return {
    name: 'sin-module-preload',
    configEnvironment(name) {
      if (name === 'client') return { build: { modulePreload: false } }
    },
  }
}

export default defineConfig({
  site: sitio.url,
  // No usamos astro:assets en runtime: evita empaquetar el endpoint /_image y ~43 KB muertos en el Worker.
  adapter: cloudflare({ imageService: 'custom' }),
  image: {
    service: passthroughImageService(),
    endpoint: { entrypoint: './src/data/sin-imagen.ts' },
  },
  session: false,
  integrations: [
    { name: 'estilos', hooks: { 'astro:build:done': estilos } },
    {
      name: 'tarjetas-sociales',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const { tarjetas } = await import('./scripts/tarjetas.mjs')
          await tarjetas({ dir })
        },
      },
    },
  ],
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [registroEstaticoPlugin(), logosPlugin(), sinModulePreloadPlugin()],
    build: { assetsInlineLimit: 0, modulePreload: false },
    define: {
      'import.meta.env.INCIDENTES_BUILD': JSON.stringify(Date.now().toString(36)),
      'import.meta.env.INCIDENTES_TRANSICIONES_HASH': JSON.stringify(hashTransiciones),
    },
  },
})
