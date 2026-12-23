import type { Dano } from './guias.ts'

/** Un símbolo por tipo de daño, en una cuadrícula de 24 × 24: el trazo blanco y el amarillo de la marca. */
const trazos: Record<Dano, [string, string]> = {
  // Corazón con una cruz.
  fisico: ['M12 20.3 4.5 12.8a4.8 4.8 0 0 1 6.8-6.7l.7.7.7-.7a4.8 4.8 0 0 1 6.8 6.7Z', 'M12 10v5M9.5 12.5h5'],
  // Busto partido en dos mitades que no encajan: una imagen manipulada.
  suplantacion: [
    'M10.8 3.2a4.4 4.4 0 0 0 0 8.8M10.8 15a7.3 7.3 0 0 0-7.3 5.6',
    'M14.2 5.2a4.4 4.4 0 0 1 0 8.8M14.2 17a7.3 7.3 0 0 1 6.3 3.6',
  ],
  // Signo «distinto de»: trato desigual.
  discriminacion: ['M4.5 9h15M4.5 15h15', 'M15.8 4 8.2 20'],
  // Escrito con un aspa: una resolución equivocada.
  decision: ['M18.5 10.5V7.8L14 3.2H5.5v17.6h5.5', 'M14.5 14.8l5.4 5.4m0-5.4-5.4 5.4'],
  // Persona encuadrada por una cámara.
  vigilancia: [
    'M15 9.4a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6.8 17.6a5.2 5.2 0 0 1 10.4 0',
    'M2.8 7.3V2.8h4.5M16.7 2.8h4.5v4.5M21.2 16.7v4.5h-4.5M7.3 21.2H2.8v-4.5',
  ],
  // Documento con un candado abierto: datos expuestos.
  datos: [
    'M18.5 9.5V7.8L14 3.2H5.5v17.6h4.5',
    'M13.5 15.8h7.5v5h-7.5ZM15.2 15.8v-1.5a2.05 2.05 0 0 1 4-.6',
  ],
  // Tarjeta bancaria.
  estafa: ['M5 5h14q2.2 0 2.2 2.2v9.6q0 2.2-2.2 2.2H5q-2.2 0-2.2-2.2V7.2Q2.8 5 5 5Z', 'M3 10h18'],
  // Bocadillo con un aspa: una respuesta falsa.
  invento: [
    'M5 3.8h14q2 0 2 2v9q0 2-2 2h-7l-5 4v-4H5q-2 0-2-2v-9q0-2 2-2Z',
    'M9.6 7.9l4.8 4.8m0-4.8-4.8 4.8',
  ],
}

/** Cuadro con el símbolo del daño, para los casos sin entidad identificada. Misma forma que `logoInicial`. */
export const iconoDano = (dano: Dano, size: number): string =>
  `<svg class="logo-inicial" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 28 28"><rect width="28" height="28" rx="6" fill="#19191b"/><g transform="translate(4.6 4.6) scale(.783)" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path stroke="#fff" d="${trazos[dano][0]}"/><path stroke="#f5ae00" d="${trazos[dano][1]}"/></g></svg>`
