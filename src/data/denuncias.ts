import { correo } from './pregunta.ts'

/** Última vez que se contrastó la página /denunciar/ con sus fuentes. */
export const revisionDenuncias = '2026-12-22'

/** Fuentes de la página /denunciar/. */
export const reglamentoConsolidado = 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:02024R1689-20260727'
export const directrices = 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:C_202606005'

export const correoAesia = 'info@aesia.gob.es'
export const herramientaOficina = 'https://digital-strategy.ec.europa.eu/en/policies/ai-act-complaints-tool'

/** Algunos programas de correo cortan los enlaces `mailto:` de más de 2.000 caracteres. */
export const maxMailto = 2000
/** Límites de los campos del formulario: con texto sin tildes ni saltos, el enlace cabe en `maxMailto`. */
export const limites = { entidad: 100, web: 200, hechos: 700 } as const

export interface Caso {
  id: string
  titulo: string
  articulo: string
  sujeto: string
  obligacion: string
  excepciones: string
  autoridad: string
}

export const casos: Caso[] = [
  {
    id: 'chatbot',
    titulo: 'Chatbot que no informa de que es una IA',
    articulo: '50.1',
    sujeto: 'El proveedor del sistema.',
    obligacion:
      'Informar de que se interactúa con una IA. El aviso debe ser claro, distinguible y accesible, y llegar como tarde en la primera interacción. Suele bastar un aviso destacado antes de empezar. En contextos sensibles, como salud, finanzas, seguros, reclamaciones, menores o mayores, pueden hacer falta recordatorios. Si se le pregunta si es una IA, debe decirlo.',
    excepciones:
      'Cuando es evidente para una persona razonablemente informada y atenta; para valorarlo cuentan la edad y la discapacidad del público al que llega. Tampoco se aplica si la ley autoriza el sistema para perseguir delitos y no es un canal público de denuncia.',
    autoridad:
      'AESIA. Si es el asistente de la empresa que desarrolló el modelo, o va integrado en una plataforma o un buscador de muy gran tamaño, la Oficina de IA de la Comisión.',
  },
  {
    id: 'deepfake',
    titulo: 'Ultrafalsificación (deepfake) sin identificar',
    articulo: '50.4',
    sujeto:
      'Quien la publica o la usa bajo su autoridad (el responsable del despliegue). No obliga a quien la crea por su cuenta en su vida privada.',
    obligacion:
      'Hacer público que el contenido está generado o manipulado con IA, con una etiqueta clara y distinguible. No es necesario que retrate a una persona concreta: basta con que parezca alguien o algo que podría existir.',
    excepciones:
      'Si la ley autoriza el uso para perseguir delitos. En una obra claramente artística, satírica o de ficción basta un aviso que no dificulte su exhibición o disfrute. Para lo generado antes del 2 de agosto de 2026 la etiqueta no es obligatoria.',
    autoridad: 'AESIA, aunque quien la publica haya usado la herramienta de otra empresa.',
  },
  {
    id: 'texto',
    titulo: 'Texto informativo generado por IA sin indicarlo',
    articulo: '50.4',
    sujeto: 'El responsable del despliegue que lo publica.',
    obligacion: 'Indicar que un texto sobre asuntos de interés público está generado por IA.',
    excepciones:
      'Si una persona lo ha revisado o existe control editorial, y alguien asume la responsabilidad editorial. Un texto generado antes del 2 de agosto de 2026 y publicado después sí requiere el aviso.',
    autoridad: 'AESIA.',
  },
  {
    id: 'emociones',
    titulo: 'Reconocimiento de emociones o categorización biométrica sin informar',
    articulo: '50.3',
    sujeto: 'El responsable del despliegue.',
    obligacion: 'Informar a las personas expuestas al sistema.',
    excepciones:
      'Si la ley lo autoriza para perseguir delitos. En el trabajo y en centros educativos, la inferencia de emociones está prohibida salvo por motivos médicos o de seguridad (artículo 5).',
    autoridad: 'AESIA. Si hay tratamiento de datos personales o biometría, también la AEPD.',
  },
]

/** Formas de aviso que las Directrices consideran insuficientes (punto 38). */
export const avisoInsuficiente = [
  'Las condiciones de uso, la política de privacidad o la documentación.',
  'La dirección web.',
  'La denominación «asistente».',
  'La frase «este sitio usa IA».',
]

/** Artículo 5, resumido por letras. */
export const prohibidas = [
  'Técnicas subliminales, manipuladoras o engañosas que alteran el comportamiento y causan, o pueden causar, un perjuicio considerable (letra a).',
  'Explotación de vulnerabilidades por edad, discapacidad o situación social o económica, con ese mismo efecto (letra b).',
  'Sistemas cuya finalidad sea generar o manipular imágenes, vídeos o audios íntimos realistas de una persona identificable sin su consentimiento, o que lo hagan de forma previsible y reproducible sin medidas de seguridad razonables. Prohibido ponerlos en el mercado y usarlos con ese fin de forma profesional (letra b bis).',
  'Sistemas cuya finalidad sea generar material de abuso sexual infantil, o que lo hagan de forma previsible y reproducible sin medidas de seguridad razonables. Prohibido ponerlos en el mercado y usarlos con ese fin de forma profesional (letra b ter).',
  'Puntuación ciudadana que da lugar a un trato perjudicial injustificado o ajeno al contexto de los datos (letra c).',
  'Predicción de delitos basada únicamente en el perfil o la personalidad de una persona (letra d).',
  'Bases de datos de reconocimiento facial creadas con imágenes extraídas de forma no selectiva de internet o de cámaras (letra e).',
  'Inferencia de emociones en el trabajo y en centros educativos, salvo por motivos médicos o de seguridad (letra f).',
  'Categorización biométrica para deducir raza, opiniones políticas, afiliación sindical, convicciones religiosas o filosóficas, vida sexual u orientación sexual (letra g).',
  'Identificación biométrica remota en tiempo real en espacios de acceso público con fines policiales, fuera de las excepciones previstas (letra h).',
]

export const noIncluidos = [
  'Lo que hace un particular en su vida privada. No es responsable del despliegue y no le alcanzan ni el artículo 5 ni el artículo 50. Pueden alcanzarle el Código Penal, la protección de datos y el derecho al honor y a la propia imagen.',
  'Una imagen generada con IA que no induce a error. La etiqueta visible corresponde a las ultrafalsificaciones. La marca legible por máquina del artículo 50.2 puede ser una marca de agua o unos metadatos, y no se ve a simple vista.',
  'Lo generado antes del 2 de agosto de 2026, salvo un texto que se haya publicado después.',
  'Un chatbot cuando es evidente que es una IA.',
  'Un texto revisado por una persona que asume la responsabilidad editorial.',
  'Que falte una etiqueta no hace ilícito el contenido, ni al revés. La plataforma decide si lo retira según las leyes de contenidos, no según el Reglamento de IA.',
]

export const documentacion = [
  'Captura completa, con la dirección web visible, el día y la hora.',
  'En un chatbot, desde antes del primer mensaje, para que conste que no había aviso.',
  'La respuesta del chatbot a la pregunta de si es una IA.',
]

export interface Autoridad {
  supuesto: string
  autoridad: string
  url: string
}

export const autoridades: Autoridad[] = [
  {
    supuesto: 'Incumplimiento del Reglamento de IA, salvo los casos de la fila siguiente',
    autoridad: 'AESIA. No tiene formulario propio de denuncias: contacto general o info@aesia.gob.es',
    url: 'https://aesia.digital.gob.es/es/contacto',
  },
  {
    supuesto: 'Asistente de la misma empresa que desarrolló el modelo, o IA integrada en una plataforma o un buscador de muy gran tamaño',
    autoridad: 'Oficina de IA de la Comisión. Pide identificarse; se puede escribir en español',
    url: herramientaOficina,
  },
  {
    supuesto: 'Tratamiento de datos personales o biométricos, o decisión automatizada sobre una persona',
    autoridad: 'AEPD, o la autoridad autonómica en su ámbito',
    url: 'https://sedeaepd.gob.es/sede-electronica-web/vistas/infoSede/tramitesCiudadanoReclamaciones.jsf',
  },
  {
    supuesto: 'Difusión de imágenes sexuales o violentas de una persona sin su consentimiento',
    autoridad: 'Canal prioritario de la AEPD y Policía o Guardia Civil',
    url: 'https://www.aepd.es/canalprioritario',
  },
  {
    supuesto: 'Engaño en la venta o la contratación',
    autoridad: 'Consumo de la comunidad autónoma o del ayuntamiento; el Ministerio si afecta a varias comunidades o es por internet',
    url: 'https://dsca.sede.gob.es/pagina?id=Denuncias-por-infracciones-de-consumo',
  },
  {
    supuesto: 'Plataforma que no atiende el aviso de un contenido ilícito',
    autoridad: 'CNMC, después de avisar a la plataforma. No retira contenidos',
    url: 'https://www.cnmc.es/sectores-que-regulamos/servicios-digitales-dsa/reclamaciones',
  },
  {
    supuesto: 'Información aportada por quien trabaja o ha trabajado en la empresa',
    autoridad: 'Canal de informantes de la Oficina de IA (admite anónimos) y Ley 2/2023',
    url: 'https://digital-strategy.ec.europa.eu/en/policies/ai-act-whistleblower-tool',
  },
]

/** Tipos de caso del formulario: qué artículo se cita y cómo se resume en el escrito. */
export const tipos = {
  chatbot: {
    etiqueta: 'Chatbot que no informa de que es una IA',
    cita: 'el artículo 50.1 del Reglamento (UE) 2024/1689, que exige que las personas sepan que hablan con una IA',
    tema: 'Posible incumplimiento del artículo 50.1 del Reglamento de IA',
  },
  deepfake: {
    etiqueta: 'Ultrafalsificación (deepfake) sin identificar',
    cita: 'el artículo 50.4 del Reglamento (UE) 2024/1689, que exige hacer público que un deepfake está generado o manipulado con IA',
    tema: 'Posible incumplimiento del artículo 50.4 del Reglamento de IA',
  },
  texto: {
    etiqueta: 'Texto informativo generado por IA sin indicarlo',
    cita: 'el artículo 50.4 del Reglamento (UE) 2024/1689, que exige avisar de que un texto sobre asuntos de interés público es de IA',
    tema: 'Posible incumplimiento del artículo 50.4 del Reglamento de IA',
  },
  emociones: {
    etiqueta: 'Reconocimiento de emociones o categorización biométrica sin informar',
    cita: 'el artículo 50.3 del Reglamento (UE) 2024/1689, que exige avisar a quien se expone a un sistema de reconocimiento de emociones o de categorización biométrica',
    tema: 'Posible incumplimiento del artículo 50.3 del Reglamento de IA',
  },
  practica: {
    etiqueta: 'Práctica prohibida',
    cita: 'el artículo 5 del Reglamento (UE) 2024/1689, que recoge las prácticas de IA prohibidas',
    tema: 'Posible incumplimiento del artículo 5 del Reglamento de IA',
  },
  otro: {
    etiqueta: 'Otro caso',
    cita: 'el Reglamento (UE) 2024/1689 [artículo, si se conoce]',
    tema: 'Posible incumplimiento del Reglamento de IA',
  },
} as const
export type Tipo = keyof typeof tipos

export interface Campos {
  tipo: Tipo
  entidad: string
  web: string
  /** Día en formato ISO (aaaa-mm-dd), como lo da `<input type="date">`. */
  dia: string
  /** Hora en formato hh:mm. */
  hora: string
  hechos: string
  /** Va a la Oficina de IA de la Comisión y no a la AESIA. */
  oficina: boolean
}

// Sin tipo elegido (el desplegable empieza vacío), el escrito no cita un artículo concreto.
const tipoDe = (c: Partial<Campos>) => tipos[c.tipo ?? 'otro'] ?? tipos.otro
const hueco = (valor: string, etiqueta: string) => valor.trim() || `[${etiqueta}]`
const diaLegible = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : iso)

/** El escrito afirma solo lo que la persona ha puesto: lo que falta sale entre corchetes. */
export function escrito(c: Partial<Campos> = {}) {
  const tipo = tipoDe(c)
  const destino = c.oficina ? 'la Oficina de IA de la Comisión Europea' : 'la Agencia Española de Supervisión de la Inteligencia Artificial (AESIA)'
  return `A ${destino}:

Me llamo [nombre y apellidos]. Creo que lo que describo abajo puede incumplir ${tipo.cita}.

Entidad: ${hueco(c.entidad ?? '', 'entidad')}
Dirección web: ${hueco(c.web ?? '', 'dirección web')}
Día y hora: ${hueco(diaLegible(c.dia ?? ''), 'día')}, ${hueco(c.hora ?? '', 'hora')}
Qué ocurrió: ${hueco(c.hechos ?? '', 'qué ocurrió')}

Pido que se tenga en cuenta este escrito como reclamación del artículo 85 del Reglamento. Puedo ampliar la información si la necesitan.

Un saludo,
[nombre y apellidos]`
}

/** Enlace `mailto:` a la AESIA con el escrito. */
export const enlaceAesia = (c: Partial<Campos> = {}) =>
  correo(correoAesia, escrito(c), tipoDe(c).tema)
