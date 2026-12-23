import { config } from './scripts/config.mjs'
import { bindings, defineConfig, exports } from 'cf/config'
export default defineConfig({
  accountId: config.accountId,
  worker: {
    name: 'incidentes-ia',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-10',
    // Es el dominio de src/data/sitio.ts. No se importa: el plugin de Cloudflare bloquea en `dev` lo que importe este archivo.
    domains: config.zona ? ['incidentesia.es'] : [],
    workersDev: config.workersDevTemporal === true,
    previewUrls: false,
    observability: { enabled: false },
    assets: { runWorkerFirst: ['/api/*', '/mcp', '/mcp/'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: config.baseDatos }),
      AVISOS: bindings.kv({ id: config.namespace }),
      TURNSTILE: bindings.secret(),
    },
    exports: { Limite: exports.durableObject({ storage: 'sqlite' }) },
  },
})
