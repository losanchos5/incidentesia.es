import { fecha } from './registro.ts'

export const modeloAepd = 'https://www.aepd.es/documento/formulario-derecho-de-acceso.pdf'
export const modeloSupresion = 'https://www.aepd.es/documento/formulario-derecho-de-supresion.pdf'
export const asunto = 'Solicitud de acceso a mis datos personales'
export const asuntoSupresion = 'Solicitud de supresión de mis datos personales'

/** Título de la carta. A un organismo público no se le pide como a un cliente: no se nombra y no se ofrece la supresión. */
export const tituloSolicitud = (nombre?: string, publica?: string | null) =>
  publica === 'organismo'
    ? 'Solicitar información a la entidad sobre decisiones automatizadas'
    : `Solicitar información ${nombre ? `a ${nombre} ` : ''}sobre decisiones automatizadas`

const saludo = (entidad?: string, publicado?: string) =>
  `A la persona responsable de protección de datos${entidad ? ' de ' + entidad : ''}:

Me llamo [nombre y apellidos].${publicado ? ` Les escribo por un caso de inteligencia artificial publicado el ${fecha(publicado)}.` : ''}`

const firma = `Me pueden identificar por este correo. Si necesitan algo más, díganme qué dato. No adjunto mi DNI porque no es necesario para esta solicitud.

Un saludo,
[nombre y apellidos]`

/**
 * Solicitud de información sobre decisiones automatizadas: derecho de acceso del artículo 15.1.h del RGPD y
 * derechos del artículo 22. No se cita el artículo 86 del Reglamento de IA: su aplicación práctica depende del
 * alto riesgo, aplazado a diciembre de 2027. Algunos programas de correo cortan los enlaces de más de 2.000
 * caracteres: `bun run verificar` avisa si se pasa.
 */
export function solicitud(entidad?: string, publicado?: string) {
  return `${saludo(entidad, publicado)}

Según el artículo 15 del RGPD, pido que me faciliten gratis y en el plazo de un mes:

1. Si toman decisiones automatizadas sobre mí, incluida la elaboración de perfiles, y en qué casos (artículo 15.1.h).
2. La lógica aplicada, es decir, qué datos y qué criterios usa el sistema, explicados de forma comprensible.
3. La importancia y las consecuencias previstas de ese tratamiento para mí.
4. Si hay intervención humana en la decisión y quién puede revisarla.
5. Una copia de los datos personales que usan para esas decisiones.

Si alguna decisión sobre mí se ha basado únicamente en un tratamiento automatizado y me produce efectos jurídicos o me afecta de modo significativo, pido que una persona la revise, poder expresar mi punto de vista e impugnarla, como prevé el artículo 22 del RGPD.

${firma}`
}

/** Solicitud del derecho de supresión, resumida del modelo de la AEPD, para quien ya no tiene relación con la entidad. */
export function supresion(entidad?: string, publicado?: string) {
  return `${saludo(entidad, publicado)} Ya no tengo ninguna relación con ustedes.

Según el artículo 17 del RGPD, pido que borren mis datos personales, porque ya no son necesarios para el fin con el que los recogieron, y que me confirmen el resultado en el plazo de un mes.

Si la ley les obliga a guardar alguno, díganme cuál, por qué y hasta cuándo. Mientras tanto, deben bloquearlo, como exige el artículo 32 de la Ley Orgánica 3/2018. Si han comunicado mis datos a otras entidades, pido que les comuniquen la supresión y me digan cuáles son (artículo 19 del RGPD).

${firma}`
}

export const correo = (destino: string, texto: string, tema = asunto) =>
  `mailto:${destino}?subject=${encodeURIComponent(tema)}&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}`
