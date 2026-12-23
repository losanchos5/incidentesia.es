/** Daños con guía propia, del más delicado al menos. La letra los abrevia en /datos/registro.json. */
export const danosConGuia = {
  fisico: {
    letra: 'f',
    ruta: '/guias/dano-fisico/',
    nombre: 'Daño a la salud',
    tuyo: 'tu salud, física o mental',
  },
  suplantacion: {
    letra: 's',
    ruta: '/guias/deepfake/',
    nombre: 'Deepfake o voz clonada',
    tuyo: 'tu imagen o tu voz',
  },
  discriminacion: {
    letra: 'd',
    ruta: '/guias/discriminacion/',
    nombre: 'Discriminación',
    tuyo: 'un trato discriminatorio',
  },
  decision: {
    letra: 'a',
    ruta: '/guias/decision-automatica/',
    nombre: 'Decisión automatizada',
    tuyo: 'una decisión automatizada sobre ti',
  },
  vigilancia: {
    letra: 'v',
    ruta: '/guias/vigilancia/',
    nombre: 'Reconocimiento facial y vigilancia',
    tuyo: 'tu imagen en un sistema de vigilancia',
  },
  datos: {
    letra: 't',
    ruta: '/guias/datos/',
    nombre: 'Datos expuestos o alterados',
    tuyo: 'tus datos personales',
  },
  estafa: {
    letra: 'e',
    ruta: '/guias/estafa/',
    nombre: 'Estafa con IA',
    tuyo: 'una estafa hecha con IA',
  },
  invento: {
    letra: 'i',
    ruta: '/guias/informacion-inventada/',
    nombre: 'Información inventada',
    tuyo: 'una información falsa sobre ti',
  },
} as const

export type Dano = keyof typeof danosConGuia
export const danos = Object.keys(danosConGuia) as Dano[]

/** Convierte «estafa,suplantacion» en una lista en el orden de las guías. */
export function leerDanos(lista: string): Dano[] {
  const claves = lista ? lista.split(',') : []
  for (const c of claves) if (!(c in danosConGuia)) throw new Error('Daño desconocido: ' + c)
  return danos.filter((d) => claves.includes(d))
}
export const codigoDanos = (lista: Dano[]) => lista.map((d) => danosConGuia[d].letra).join('')
