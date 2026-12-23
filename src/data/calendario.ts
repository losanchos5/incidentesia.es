/** Fechas del Reglamento (UE) 2024/1689 según su artículo 113 y el Reglamento (UE) 2026/1744. */
export const reglamento = 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:L_202401689'
export const omnibus = 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:L_202601744'

export interface Hito {
  /** Día en que empieza a aplicarse, en formato ISO. */
  fecha: string
  titulo: string
  texto: string
  /** Dónde lo dice el texto oficial. */
  fuente: [nombre: string, url: string]
}

export const hitos: Hito[] = [
  {
    fecha: '2025-02-02',
    titulo: 'Prohibiciones y alfabetización',
    texto:
      'Se aplican los capítulos I y II: las prácticas prohibidas del artículo 5 y la obligación de adoptar medidas para apoyar la alfabetización en IA del personal, sin exigir un nivel concreto (artículo 4). Quedan fuera las dos prohibiciones nuevas de la fecha del 2 de diciembre de 2026.',
    fuente: ['Reglamento 2024/1689, art. 113 a), según el 2026/1744 (art. 1, punto 40)', omnibus],
  },
  {
    fecha: '2025-08-02',
    titulo: 'Modelos de uso general, autoridades y sanciones',
    texto:
      'Se aplican la sección 4 del capítulo III (organismos notificados), el capítulo V (modelos de IA de uso general), el VII (gobernanza), el XII (sanciones) y el artículo 78 (confidencialidad). Se exceptúa el artículo 101, las multas a los proveedores de modelos de uso general. Desde esta fecha, el proveedor de un modelo de uso general con riesgo sistémico comunica sus incidentes graves a la Oficina de IA sin demora indebida (artículo 55.1 c).',
    fuente: ['Reglamento 2024/1689, art. 113 b)', reglamento],
  },
  {
    fecha: '2026-07-27',
    titulo: 'Entra en vigor el Ómnibus digital sobre IA',
    texto:
      'El Reglamento 2026/1744, publicado el 24 de julio de 2026, entra en vigor a los tres días. Modifica el calendario del Reglamento de IA. Sus artículos 102 a 110 se aplican desde esta fecha.',
    fuente: ['Reglamento 2026/1744, art. 4, y art. 113 d) del 2024/1689 (art. 1, punto 40)', omnibus],
  },
  {
    fecha: '2026-08-02',
    titulo: 'Aplicación general',
    texto:
      'Empieza a aplicarse el resto del Reglamento, incluida la transparencia del artículo 50 (avisar de que se habla con una IA y marcar el contenido sintético) y la notificación de incidentes graves del artículo 73, que obliga solo a los proveedores de sistemas de alto riesgo. La clasificación de alto riesgo llega el 2 de diciembre de 2027 y el 2 de agosto de 2028, así que su efecto práctico es limitado hasta entonces. También se aplican las multas del artículo 101, el derecho a reclamar ante la autoridad de vigilancia del mercado (artículo 85) y la protección de quienes informan desde dentro de una empresa (artículo 87).',
    fuente: ['Reglamento 2024/1689, art. 113, párrafo segundo', reglamento],
  },
  {
    fecha: '2026-12-02',
    titulo: 'Nuevas prohibiciones y marcado de contenido anterior',
    texto:
      'Se prohíbe poner en el mercado un sistema de IA cuya finalidad sea generar imágenes, vídeos o audios realistas de las partes íntimas de una persona identificable, o de ella en actividades sexuales, sin su consentimiento, o que lo permita de forma previsible y reproducible sin medidas de seguridad razonables. Se prohíbe también usarlo para eso a quien lo emplea en su actividad profesional, y lo mismo con el material de abuso sexual infantil (artículo 5.1, letras b bis y b ter). Un particular en su vida privada queda fuera del Reglamento: le alcanzan el Código Penal, la protección de datos y el derecho a la propia imagen. Los hechos anteriores a esta fecha no incumplían la prohibición. Además, los proveedores de sistemas que generan contenido sintético y ya estaban en el mercado antes del 2 de agosto de 2026 deben cumplir el artículo 50.2, la marca legible por máquina.',
    fuente: ['Reglamento 2026/1744, art. 1, puntos 7 y 40, y art. 111.4 del 2024/1689', omnibus],
  },
  {
    fecha: '2027-12-02',
    titulo: 'Alto riesgo del anexo III',
    texto:
      'Se aplican las secciones 1 a 3 del capítulo III (requisitos y obligaciones) a los sistemas de alto riesgo del artículo 6.2 y el anexo III: empleo, educación, acceso a servicios esenciales, justicia y otros.',
    fuente: ['Reglamento 2024/1689, art. 113 c) i), según el 2026/1744', omnibus],
  },
  {
    fecha: '2028-08-02',
    titulo: 'Alto riesgo del anexo I',
    texto:
      'Lo mismo para los sistemas de alto riesgo que son componentes de seguridad de productos regulados por la legislación del anexo I, según el artículo 6.1.',
    fuente: ['Reglamento 2024/1689, art. 113 c) ii), según el 2026/1744', omnibus],
  },
  {
    fecha: '2030-08-02',
    titulo: 'Sistemas anteriores de las autoridades públicas',
    texto:
      'Los sistemas de alto riesgo que usan las autoridades públicas y ya estaban en el mercado antes de las fechas de aplicación deben cumplir el Reglamento, aunque no hayan cambiado.',
    fuente: ['Reglamento 2024/1689, art. 111.2, según el 2026/1744', omnibus],
  },
]
