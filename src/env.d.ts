declare module 'cloudflare:workers' {
  export const env: {
    DB: import('@cloudflare/workers-types').D1Database
    AVISOS: import('@cloudflare/workers-types').KVNamespace
    TURNSTILE?: string
  }
  export const exports: {
    Limite: import('@cloudflare/workers-types').DurableObjectNamespace<import('./limite').Limite>
  }
  export const DurableObject: typeof import('@cloudflare/workers-types').CloudflareWorkersModule.DurableObject
  export const waitUntil: (tarea: Promise<unknown>) => void
}

declare module 'virtual:logos' {
  /** Entidades con icono en public/logos. */
  export const logos: string[]
}

declare module 'virtual:registro-estatico' {
  export type IncidenteEstatico = import('./data/registro').Incidente & {
    sector: string
    slug: string
    fechaMs: number
    /** Primer día del fallo, solo si una fuente da el día exacto. */
    ocurrido: string | null
    /** Sistema implicado, o null. */
    sistema: string | null
    /** Letra del artículo 3.49 del Reglamento de IA si encajaría como incidente grave. */
    supuesto: import('./data/registro').Supuesto | null
    /** Lectura editorial según el Reglamento de IA. */
    ambito: import('./data/registro').Ambito
    privacidad: string | null
    sancion: import('./data/registro').Sancion | null
    /** Novedades y correcciones de la ficha, de la más antigua a la más reciente. */
    cambios: [dia: string, nota: string][]
  }
  export type EntidadEstatica = import('./data/registro').Distintivos & {
    id: string
    nombre: string
    sector: string
    /** Correo de protección de datos que la entidad ha dado a los afectados. */
    privacidad: string | null
  }
  export interface Sistema {
    id: string
    nombre: string
    proveedor: string | null
    descripcion: string
  }
  export interface RegistroCliente {
    e: [
      id: string,
      nombre: string,
      ibex35: string | null,
      gran_empresa: number,
      publica: 'empresa' | 'organismo' | null,
      participacion_publica: string | null,
      sector: string,
      /** 1 si hay icono en public/logos. */
      logo: 0 | 1,
    ][]
    b: [
      entidadIdx: number,
      fecha: string,
      gravedadIdx: number,
      resumen: string,
      extraNorm: string,
      revisar: 0 | 1,
      /** Letras de los daños, como «se». Ver codigoDanos en guias.ts. */
      danos: string,
      /** Suma de 1 si es una prueba propia y 2 si puede no ser IA. */
      marcas: number,
    ][]
  }
  export const incidentes: IncidenteEstatico[]
  export const entidades: EntidadEstatica[]
  export const sistemas: Sistema[]
  export const registroCliente: RegistroCliente
}
