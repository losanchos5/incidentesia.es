import type { Dano } from './guias'

/** Título y texto. El texto admite enlaces como [texto](url). */
type Paso = [titulo: string, texto: string]

export interface Guia {
  titulo: string
  descripcion: string
  entrada: string[]
  ahora: Paso[]
  /** Qué hacer si el daño sigue o hay que reclamar. */
  usado: { titulo: string; pasos: Paso[] }
  /** Lo que no hace falta o no sirve. */
  innecesario: string[]
  fuentes: [string, string][]
}

/** Última vez que se contrastaron las guías con sus fuentes. */
export const revisionGuias = '2026-12-22'

const rgpd = 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679'
const reglamento = 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:L_202401689'
const omnibus = 'https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:L_202601744'
const reclamarAepd = 'https://sedeaepd.gob.es/sede-electronica/procedures/claims'
const derechosAepd = 'https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos'
const canalAepd = 'https://www.aepd.es/canalprioritario'
const decisionesAepd =
  'https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-no-ser-objeto-de-decisiones-individuales'
const denunciar = 'https://denuncias.policia.es/OVD/'
const denunciarEstafaGc = 'https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687'
const incibe = 'https://www.incibe.es/linea-de-ayuda-en-ciberseguridad'
const reclamarBanco =
  'https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/consultasreclama/comorealizarrecl/'
const igualdad = 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-11589'
const consumo = 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555'
const cnmc = 'https://blog.cnmc.es/2026/01/20/desnudos-ia-grok/'
const defensor = 'https://www.defensordelpueblo.es/'
const aesia = 'https://aesia.digital.gob.es/es'
const accesoAepd = 'https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-acceso'
const rectificacionAepd = 'https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-rectificacion'
const ciberincidentes = 'https://www.incibe.es/ciudadania/avisos/recomendaciones-de-ciberseguridad-ante-ciberincidentes'
const brechas = 'https://brechas.es'
const linea024 = 'https://www.sanidad.gob.es/linea024/home.htm'

export const guias: Record<Dano, Guia> = {
  fisico: {
    titulo: 'Qué hacer si un sistema de IA te ha causado un daño a la salud',
    descripcion:
      'Pasos tras una lesión, física o mental, o un riesgo para tu salud con un sistema de IA: qué guardar, a quién avisar y la ley de productos defectuosos.',
    entrada: [
      'Un sistema de IA puede formar parte de un coche, un dispositivo médico, una máquina o un servicio sanitario. Si falla, puede dañar tu salud, física o mental.',
      'Lo primero es tu salud. Lo demás puede esperar unas horas, pero conviene no perder las pruebas.',
    ],
    ahora: [
      [
        'Pide atención sanitaria',
        'Si hay riesgo para tu vida o tu salud, llama a emergencias o acude a urgencias. Pide que el informe médico recoja la fecha, la lesión o el daño psicológico y cómo se produjo.',
      ],
      [
        'Llama al 024 si tienes pensamientos suicidas',
        'El [024](' +
          linea024 +
          ') es la línea telefónica del Ministerio de Sanidad para personas con pensamientos o riesgo de conducta suicida, y para sus familiares y allegados. Si la vida corre peligro ahora, llama al 112.',
      ],
      [
        'Anota qué sistema era y quién lo usaba',
        'Escribe el nombre del producto o servicio, la versión si la ves, el lugar y la hora. Apunta quién lo ofrecía o lo manejaba: el fabricante, el centro sanitario, la empresa.',
      ],
      [
        'Guarda las pruebas',
        'Conserva el informe médico, las fotos, los mensajes del sistema, los correos y los justificantes de compra o de uso. No repares ni borres el aparato si puedes evitarlo.',
      ],
      [
        'Avisa por escrito a la entidad',
        'Cuéntale qué pasó y pídele que conserve los registros del sistema. Guarda su respuesta. Si recibes una respuesta que atribuye todo al sistema, guárdala también.',
      ],
      [
        'Denuncia si hay lesiones o daños',
        'Puedes denunciar en una comisaría o en un puesto de la Guardia Civil. La [Policía Nacional](' +
          denunciar +
          ') tiene una oficina virtual: mira en ella si tu caso admite denuncia por internet.',
      ],
    ],
    usado: {
      titulo: 'Si quieres reclamar una indemnización',
      pasos: [
        [
          'Mira la ley de productos defectuosos',
          'La [ley de consumidores](' +
            consumo +
            ') hace responsables a los productores de los daños que causen los defectos de sus productos (art. 135). Es defectuoso el que no ofrece la seguridad que cabría esperar (art. 137). La ley habla de bienes muebles (art. 136): si el defecto está solo en un programa, habla con un abogado.',
        ],
        [
          'Cuenta los plazos',
          'La acción para reclamar daños prescribe a los tres años desde que sufriste el perjuicio, y el derecho se extingue a los diez años de la puesta en circulación del producto (arts. 143 y 144).',
        ],
        [
          'Reclama ante la autoridad de IA',
          'El Reglamento europeo de IA permite reclamar ante la autoridad de vigilancia del mercado si crees que se ha infringido (art. 85). En España, la [AESIA](' +
            aesia +
            ') es el organismo público que supervisa la IA, según su web. Cómo y a quién avisar, en [la página de denuncias](/denunciar/).',
        ],
      ],
    },
    innecesario: [
      'No hace falta saber cómo funciona el sistema para reclamar. Basta con contar qué pasó y qué daño causó.',
      'No hace falta que la entidad reconozca el error para pedir que conserve los datos.',
    ],
    fuentes: [
      ['Ley General para la Defensa de los Consumidores y Usuarios (BOE)', consumo],
      ['Reglamento (UE) 2024/1689, de inteligencia artificial', reglamento],
      ['AESIA · Agencia Española de Supervisión de la IA', aesia],
      ['Policía Nacional · Oficina virtual de denuncias', denunciar],
      ['Ministerio de Sanidad · Línea 024 de atención a la conducta suicida', linea024],
    ],
  },

  suplantacion: {
    titulo: 'Qué hacer si alguien ha usado tu imagen o tu voz con IA',
    descripcion:
      'Pasos si hay un deepfake o una voz clonada tuya: pedir la retirada, el canal prioritario de la AEPD, la denuncia y qué hacer si la víctima es menor.',
    entrada: [
      'La IA permite crear imágenes, vídeos y audios falsos de una persona real. A veces son de contenido sexual. A veces se usan para engañar o para chantajear.',
      'No es culpa de la persona afectada. Hay vías para pedir que lo retiren y para denunciar.',
    ],
    ahora: [
      [
        'Guarda la dirección y la fecha',
        'Anota la dirección web, la cuenta que lo publica y el día. Haz capturas de la página, no del contenido. Evita copiarlo o reenviarlo, aunque sea para enseñarlo.',
      ],
      [
        'Pide a la plataforma que lo retire',
        'Las plataformas que ofrecen servicios en la UE deben tener un botón para denunciar contenidos ilícitos. Si no te hacen caso, puedes reclamar por su sistema interno durante seis meses. Lo explica la [CNMC](' +
          cnmc +
          ').',
      ],
      [
        'Usa el canal prioritario de la AEPD',
        'Sirve para pedir la retirada urgente de fotos, vídeos o audios de carácter sexual o violento que se difunden en internet, sobre todo si afectan a menores. Puede usarlo la persona afectada o cualquiera que lo conozca. No vale si la difusión es por WhatsApp, Telegram o correo. Mira [cuándo sí y cuándo no](' +
          canalAepd +
          ').',
      ],
      [
        'Denuncia',
        'Puedes denunciar ante la Policía, la Guardia Civil u otras autoridades. La denuncia telemática de la Guardia Civil no admite hechos de naturaleza sexual ni denuncias de menores: en esos casos, ve en persona a un puesto.',
      ],
      [
        'Pide apoyo',
        'El [017 de INCIBE](' +
          incibe +
          ') es gratuito y confidencial, y atiende de 8:00 a 23:00 todos los días del año. Ofrece asesoramiento técnico, psicosocial y legal.',
      ],
    ],
    usado: {
      titulo: 'Si la víctima es menor, o eres su familia',
      pasos: [
        [
          'Si eres menor',
          'No has hecho nada malo. Cuéntaselo hoy a una persona adulta de confianza. Si tienes entre 14 y 17 años, puedes escribir tú mismo o misma a la [AEPD](' +
            canalAepd +
            ') desde el enlace «Contacta con nosotros».',
        ],
        [
          'Si eres familia',
          'Habla con calma y no regañes. Haz lo mismo que arriba, pero sin ver ni guardar el contenido: con la dirección web y la fecha basta. Avisa al centro educativo si circula entre compañeros.',
        ],
        [
          'Llama al 017',
          'Atiende también a menores y a su entorno: padres, educadores y profesionales. Es gratuito y confidencial.',
        ],
        [
          'Qué dice el Reglamento de IA',
          'Desde el 2 de diciembre de 2026 el Reglamento prohíbe ofrecer una aplicación pensada para generar imágenes realistas de las partes íntimas de una persona sin su consentimiento, o que lo permita de forma previsible sin medidas de seguridad razonables. También prohíbe usarla así a quien la emplea en su actividad profesional, y lo mismo con el material de abuso sexual infantil (art. 5.1 b bis y b ter, según el [Reglamento 2026/1744](' +
            omnibus +
            ')). Un particular en su vida privada queda fuera del Reglamento: a él le alcanzan el Código Penal, la protección de datos y el derecho a la propia imagen. Los hechos anteriores a esa fecha no incumplían la prohibición.',
        ],
        [
          'Etiquetas en contenido falso',
          'Los deepfakes (en el Reglamento, «ultrafalsificaciones») deben señalarse como generados con IA cuando los publica alguien en su actividad profesional (art. 50.4). No toda imagen hecha con IA necesita una etiqueta visible. La marca del artículo 50.2 es legible por máquina y obliga al proveedor del sistema. Puedes avisar de la falta de etiqueta en [la página de denuncias](/denunciar/).',
        ],
      ],
    },
    innecesario: [
      'Para usar el canal prioritario de la AEPD no hace falta ser la persona afectada: puede acudir cualquiera que conozca la difusión.',
      'Si la voz clonada se usó para pedirte dinero, mira también la guía de estafas con IA.',
    ],
    fuentes: [
      ['AEPD · Canal prioritario', canalAepd],
      [
        'AEPD · En qué casos puedo acudir a este canal',
        'https://www.aepd.es/preguntas-frecuentes/15-redes-sociales-difusion-ilegitima-contenidos-sensibles/FAQ-1502-en-que-casos-puedo-acudir-a-este-canal',
      ],
      [
        'AEPD · En qué casos no puedo acudir a este canal',
        'https://www.aepd.es/preguntas-frecuentes/15-redes-sociales-difusion-ilegitima-contenidos-sensibles/FAQ-1503-en-que-casos-no-puedo-acudir-a-este-canal',
      ],
      ['CNMC · Desnudos creados con la IA de Grok: cómo actuar', cnmc],
      ['Guardia Civil · Denuncia telemática', denunciarEstafaGc],
      ['INCIBE · Tu Ayuda en Ciberseguridad (017)', incibe],
      ['Reglamento (UE) 2026/1744 (Ómnibus digital sobre IA)', omnibus],
    ],
  },

  discriminacion: {
    titulo: 'Qué hacer si un algoritmo te ha discriminado',
    descripcion:
      'Qué guardar y a quién reclamar si un sistema automático te rechaza o te penaliza por tu origen, sexo, edad u otra condición: la ley de igualdad de trato y el RGPD.',
    entrada: [
      'Un sistema de IA puede rechazar candidaturas, valorar riesgos o repartir ayudas de forma peor para ciertos grupos. Muchas veces no lo notas: solo ves el resultado.',
      'La ley española de igualdad de trato prohíbe discriminar por origen, sexo, edad, discapacidad, salud, situación socioeconómica y otras condiciones (art. 2).',
    ],
    ahora: [
      [
        'Guarda la decisión',
        'Conserva el correo, la carta o la captura con la fecha. Apunta quién decidió y qué datos usó, si lo sabes.',
      ],
      [
        'Pregunta cómo se decidió',
        'Escribe a la entidad y pregunta si la decisión fue automática, qué datos se usaron y qué criterios. Es tu [derecho de acceso](' +
          derechosAepd +
          '): deben responderte en un mes, ampliable a tres.',
      ],
      [
        'Pide intervención humana',
        'Si la decisión se basó solo en un tratamiento automático y te afecta de forma significativa, tienes derecho a no ser objeto de ella (art. 22 del RGPD). En algunos casos la entidad puede aplicarla, pero debe permitir que una persona la revise, que expongas tu punto de vista y que la impugnes. Lo explica la [AEPD](' +
          decisionesAepd +
          ').',
      ],
      [
        'Reúne indicios',
        'La ley de igualdad dice que, si aportas indicios fundados de discriminación, corresponde a la otra parte justificar de forma objetiva y razonable su decisión (art. 30). Guarda comparaciones: qué respondieron a otras personas en tu misma situación.',
      ],
    ],
    usado: {
      titulo: 'Si no te responden o la respuesta no basta',
      pasos: [
        [
          'Reclama ante la AEPD',
          'Si se han tratado tus datos y no te atienden, puedes presentar una [reclamación](' +
            reclamarAepd +
            '). Hay un apartado para solicitudes de derechos no atendidas. Antes tienes que haber escrito a la entidad.',
        ],
        [
          'Si es una administración pública',
          'La ley pide a las administraciones que cuiden la transparencia y la minimización de sesgos de los algoritmos que usan en decisiones (art. 23). Puedes pedir información y, si crees que vulneran tus derechos, acudir al [Defensor del Pueblo](' +
            defensor +
            '), cuya actuación es gratuita.',
        ],
        [
          'Mira la Autoridad de igualdad de trato',
          'La ley crea la Autoridad Independiente para la Igualdad de Trato y la No Discriminación (art. 40), con la función de atender quejas de víctimas de discriminación. Comprueba en su web si ya atiende tu caso.',
        ],
        [
          'Habla con una asociación o un abogado',
          'Las organizaciones de derechos humanos y de consumidores pueden defender a sus asociados en procesos judiciales, con su autorización expresa (art. 29 de la ley, apartado 1).',
        ],
      ],
    },
    innecesario: [
      'No hace falta demostrar la intención de discriminar. La ley habla de indicios fundados.',
      'No hace falta conocer el algoritmo para empezar: puedes pedir antes que te expliquen cómo se decidió.',
    ],
    fuentes: [
      ['Ley 15/2022, integral para la igualdad de trato (BOE)', igualdad],
      ['Reglamento general de protección de datos (RGPD), arts. 22 y 77', rgpd],
      ['AEPD · Derecho a no ser objeto de decisiones individuales automatizadas', decisionesAepd],
      ['AEPD · Ejerce tus derechos', derechosAepd],
      ['AEPD · Sede electrónica, reclamaciones', reclamarAepd],
      ['Defensor del Pueblo', defensor],
    ],
  },

  decision: {
    titulo: 'Qué hacer si una decisión automatizada te ha perjudicado',
    descripcion:
      'Una prestación denegada o un crédito rechazado por un sistema automático, o una decisión de la que no te avisaron: pide revisión, corrige tus datos y reclama.',
    entrada: [
      'A veces una ayuda, un préstamo, un seguro o una cuenta se deciden con un sistema automático. Si hay un error en tus datos o en el sistema, te puede perjudicar sin que nadie lo revise.',
      'Tienes derechos para pedir que una persona revise la decisión y para corregir los datos.',
    ],
    ahora: [
      [
        'Guarda la decisión y sus plazos',
        'Conserva la resolución, el correo o la captura. Mira si indica un plazo para recurrir: es el que cuenta.',
      ],
      [
        'Pide que lo revise una persona',
        'Si la decisión se basó solo en un tratamiento automático y te afecta de forma significativa, el RGPD te da derecho a no ser objeto de ella (art. 22). Si la entidad puede aplicarla, debe permitir la intervención humana, que expongas tu punto de vista y que la impugnes. Lo explica la [AEPD](' +
          decisionesAepd +
          ').',
      ],
      [
        'Pregunta si fue automatizada',
        'Si no te dijeron que la decisión era automatizada, pregúntalo por escrito. Según la [AEPD](' +
          accesoAepd +
          '), el derecho de acceso incluye saber si existen decisiones automatizadas, también con perfiles, y recibir información significativa sobre la lógica aplicada, su importancia y las consecuencias previstas.',
      ],
      [
        'Pide corregir los datos',
        'Si los datos son inexactos, puedes exigir su rectificación sin dilación indebida (art. 16 del RGPD). Escribe a la entidad: el plazo de respuesta es de un mes, ampliable en dos más según la [AEPD](' +
          derechosAepd +
          ').',
      ],
      [
        'Pide una explicación',
        'Pregunta qué datos se usaron y cómo se llegó a la decisión (art. 15.1 h del RGPD). Pide la respuesta por escrito. El derecho a una explicación del artículo 86 del Reglamento de IA depende del anexo III y no tiene efecto práctico hasta el 2 de diciembre de 2027: hoy la vía es el RGPD, arts. 15.1 h y 22.',
      ],
    ],
    usado: {
      titulo: 'Si no te hacen caso',
      pasos: [
        [
          'Reclama ante la AEPD',
          'Si tus derechos no se atienden, presenta una [reclamación](' +
            reclamarAepd +
            '). Tienes derecho a hacerlo ante la autoridad de control (art. 77 del RGPD).',
        ],
        [
          'Si es un banco',
          'Para reclamar al Banco de España es obligatorio haber reclamado antes a la propia entidad. Los pasos están [en su web](' +
            reclamarBanco +
            ').',
        ],
        [
          'Si es una administración',
          'Puedes recurrir con los plazos que indique la resolución y presentar una queja ante el [Defensor del Pueblo](' +
            defensor +
            ').',
        ],
      ],
    },
    innecesario: [
      'No hace falta que la entidad reconozca que usó IA. Basta con que la decisión te afecte.',
      'Ejercer estos derechos es gratuito.',
    ],
    fuentes: [
      ['AEPD · Derecho a no ser objeto de decisiones individuales automatizadas', decisionesAepd],
      ['AEPD · Ejerce tus derechos', derechosAepd],
      ['AEPD · Derecho de acceso', accesoAepd],
      ['Reglamento general de protección de datos (RGPD), arts. 16, 22 y 77', rgpd],
      ['AEPD · Sede electrónica, reclamaciones', reclamarAepd],
      ['Banco de España · Cómo realizar una reclamación', reclamarBanco],
      ['Defensor del Pueblo', defensor],
    ],
  },

  vigilancia: {
    titulo: 'Qué hacer si te han identificado con reconocimiento facial',
    descripcion:
      'Cómo saber quién usa cámaras con reconocimiento facial, qué prohíbe el Reglamento de IA y cómo reclamar ante la AEPD.',
    entrada: [
      'Algunas cámaras identifican personas por su cara u otros rasgos. Pueden estar en una tienda, un estadio, un trabajo o la calle.',
      'Tu cara es un dato personal, y su uso para identificarte tiene reglas estrictas.',
    ],
    ahora: [
      [
        'Anota dónde y cuándo',
        'Apunta el lugar, la fecha y quién gestiona las cámaras. Haz una foto del cartel informativo si lo hay.',
      ],
      [
        'Pide información',
        'Escribe a la entidad responsable y pregunta qué datos recoge, para qué, con qué base legal y cuánto tiempo los guarda. Es tu [derecho de acceso](' +
          derechosAepd +
          '): deben responder en un mes.',
      ],
      [
        'Pide la supresión',
        'Puedes pedir que borren tus datos. Dilo por escrito y guarda el justificante.',
      ],
      [
        'Reclama ante la AEPD',
        'Si no te responden o crees que el uso es ilícito, presenta una [reclamación](' +
          reclamarAepd +
          '). Hay un apartado propio para videovigilancia.',
      ],
    ],
    usado: {
      titulo: 'Qué prohíbe el Reglamento de IA',
      pasos: [
        [
          'Bases de rostros copiadas de internet',
          'Desde el 2 de febrero de 2025 está prohibido crear o ampliar bases de datos de reconocimiento facial con imágenes extraídas de forma no selectiva de internet o de cámaras de circuito cerrado (art. 5.1 e).',
        ],
        [
          'Identificación en tiempo real por la policía',
          'Está prohibido, por regla general, el uso de identificación biométrica remota en tiempo real en espacios públicos, pero solo con fines policiales. Hay excepciones estrictas (art. 5.1 h). El reconocimiento facial de una tienda o un estadio no entra aquí: se juzga con el RGPD. Y comprobar que alguien es quien dice ser, uno a uno, no es identificación biométrica remota.',
        ],
        [
          'Emociones en el trabajo y la escuela',
          'Está prohibido inferir emociones en lugares de trabajo y centros educativos, salvo por motivos médicos o de seguridad (art. 5.1 f).',
        ],
      ],
    },
    innecesario: [
      'No hace falta que te hayan sancionado ni perjudicado para pedir información sobre tus datos.',
      'No hace falta saber qué sistema es exactamente: con el lugar y la fecha se puede empezar.',
    ],
    fuentes: [
      ['Reglamento (UE) 2024/1689, art. 5 (prácticas prohibidas)', reglamento],
      ['Reglamento (UE) 2026/1744 (Ómnibus digital sobre IA)', omnibus],
      ['AEPD · Ejerce tus derechos', derechosAepd],
      ['AEPD · Sede electrónica, reclamaciones', reclamarAepd],
      ['Reglamento general de protección de datos (RGPD), art. 77', rgpd],
    ],
  },

  datos: {
    titulo: 'Qué hacer si una IA ha expuesto o cambiado tus datos',
    descripcion:
      'Pasos si una IA ha dejado ver o ha alterado tus datos, o los has metido en un chatbot: pide información, rectifica, protege tus cuentas y reclama.',
    entrada: [
      'Un sistema de IA puede mostrar datos personales a quien no debía, guardar lo que alguien le escribió o cambiar un dato tuyo sin que lo notes. También puede pasar si tú o un tercero habéis metido tus datos en un chatbot.',
      'Si la filtración no tiene que ver con una IA, mira [brechas.es](' + brechas + '), un registro independiente, sin carácter oficial, de brechas de datos en España.',
    ],
    ahora: [
      [
        'Guarda lo que veas',
        'Haz capturas con la fecha, la dirección web y lo que se ve: el dato expuesto, el aviso de la entidad o el cambio que no esperabas.',
      ],
      [
        'Cambia tus claves si estaban en juego',
        'Según [INCIBE](' +
          ciberincidentes +
          '), cambia la clave desde un dispositivo de confianza y también donde la hayas reutilizado, cierra las sesiones desconocidas y revisa el correo y el teléfono de recuperación. Usa una contraseña larga y distinta para cada servicio y activa la verificación en dos pasos, empezando por el correo.',
      ],
      [
        'Pide información a la entidad',
        'Escribe a la entidad y pregunta qué datos tuyos trata y de dónde salieron. Según la [AEPD](' +
          accesoAepd +
          '), el derecho de acceso incluye una copia de tus datos, los fines del tratamiento, los destinatarios y su origen cuando no los diste tú.',
      ],
      [
        'Comprueba tus datos y pide corregirlos',
        'Si hay datos inexactos, puedes pedir su rectificación sin dilación indebida. La [AEPD](' +
          rectificacionAepd +
          ') pide que indiques a qué datos te refieres y la corrección, y que adjuntes una prueba si hace falta.',
      ],
      [
        'Pide ayuda',
        'El [017](' +
          incibe +
          ') es gratuito y confidencial, y atiende de 8:00 a 23:00 todos los días. Si hubo datos de pago, avisa también a tu banco.',
      ],
    ],
    usado: {
      titulo: 'Si no te responden o la respuesta no basta',
      pasos: [
        [
          'Espera el plazo',
          'La AEPD indica que las solicitudes deben responderse en un mes, ampliable en dos más según su complejidad. Si no te atienden, la entidad debe decirte sus razones y que puedes reclamar ante la autoridad de control.',
        ],
        [
          'Reclama ante la AEPD',
          'Puedes presentar una [reclamación](' +
            reclamarAepd +
            ') en su sede electrónica. Si lo que reclamas es que no atendieron tu solicitud de acceso o rectificación, antes tienes que haber escrito a la entidad.',
        ],
        [
          'Si es una filtración sin IA',
          'Para filtraciones y exposiciones de datos en las que no interviene una IA, consulta [brechas.es](' + brechas + ').',
        ],
      ],
    },
    innecesario: [
      'No hace falta saber si la causa fue una IA para pedir acceso o rectificación: basta con que se traten tus datos.',
      'Ejercer estos derechos es gratuito.',
    ],
    fuentes: [
      ['AEPD · Derecho de acceso', accesoAepd],
      ['AEPD · Derecho de rectificación', rectificacionAepd],
      ['AEPD · Ejerce tus derechos', derechosAepd],
      ['AEPD · Sede electrónica, reclamaciones', reclamarAepd],
      ['INCIBE · Recomendaciones ante ciberincidentes', ciberincidentes],
      ['INCIBE · Tu Ayuda en Ciberseguridad (017)', incibe],
      ['brechas.es · Registro de brechas de seguridad', brechas],
    ],
  },

  estafa: {
    titulo: 'Qué hacer si te han estafado con una voz o un vídeo falsos',
    descripcion:
      'Qué hacer si alguien te ha engañado con una voz clonada, un vídeo falso o un chatbot para sacarte dinero: banco, denuncia y 017.',
    entrada: [
      'La IA puede imitar una voz, una cara o un estilo de escribir. Con ello se piden transferencias, datos o claves haciéndose pasar por un familiar, un jefe o un banco.',
      'Si has pagado, actúa deprisa: las primeras horas importan.',
    ],
    ahora: [
      [
        'Llama a tu banco',
        'Cuéntale lo ocurrido y pide que bloquee la operación, la tarjeta o la cuenta. Pide un justificante de tu aviso.',
      ],
      [
        'Guarda las pruebas',
        'Conserva mensajes, audios, números de teléfono, correos y extractos. La Guardia Civil pide el extracto del cargo y, si hay un correo, su archivo original.',
      ],
      [
        'Cambia tus claves',
        'Si dieron datos o claves, cámbialas desde un dispositivo de confianza. No uses el enlace del mensaje.',
      ],
      [
        'Denuncia',
        'Puedes usar la [denuncia telemática de la Guardia Civil](' +
          denunciarEstafaGc +
          ') para estafas y cargos fraudulentos por medios informáticos. No admite hechos con violencia, con autor conocido, con testigos o denuncias de menores. También puedes ir a una comisaría o usar la [Oficina Virtual de la Policía](' +
          denunciar +
          ').',
      ],
      [
        'Pide ayuda',
        'El [017](' +
          incibe +
          ') es gratuito y confidencial, y atiende de 8:00 a 23:00 todos los días.',
      ],
    ],
    usado: {
      titulo: 'Si el banco no te devuelve el dinero',
      pasos: [
        [
          'Reclama a la entidad',
          'Presenta tu reclamación por escrito ante su servicio de atención al cliente. Es un paso obligatorio antes de acudir al Banco de España.',
        ],
        [
          'Reclama al Banco de España',
          'Si no te responden o la respuesta no te vale, sigue los pasos de su [web](' + reclamarBanco + ').',
        ],
        [
          'Si usaron tu imagen o tu voz',
          'Mira también la guía sobre imágenes y voces falsas: explica cómo pedir la retirada.',
        ],
      ],
    },
    innecesario: [
      'No hace falta saber quién fue para denunciar. La denuncia sirve para empezar la investigación.',
      'No hace falta demostrar que se usó IA: basta con describir cómo te engañaron.',
    ],
    fuentes: [
      ['Guardia Civil · Denuncia telemática de estafas y cargos fraudulentos', denunciarEstafaGc],
      ['Policía Nacional · Oficina virtual de denuncias', denunciar],
      ['INCIBE · Tu Ayuda en Ciberseguridad (017)', incibe],
      ['Banco de España · Cómo realizar una reclamación', reclamarBanco],
    ],
  },

  invento: {
    titulo: 'Qué hacer si una IA ha dado información falsa sobre ti',
    descripcion:
      'Si un chatbot atribuye hechos falsos a una persona o a una empresa, o te da una respuesta inventada que te perjudica: cómo guardarla, rectificarla y reclamar.',
    entrada: [
      'Los chatbots a veces inventan datos con mucha seguridad: una cita, una sentencia, un hecho sobre una persona. Eso puede perjudicar a quien lo lee y a quien aparece en la respuesta.',
      'Si la información falsa habla de ti, puedes pedir que la corrijan.',
    ],
    ahora: [
      [
        'Guarda la respuesta',
        'Haz una captura con la pregunta, la respuesta, la fecha y el nombre del servicio. Guarda también la dirección web.',
      ],
      [
        'Contrasta con una fuente oficial',
        'Comprueba el dato en el BOE, la web del organismo o el registro que corresponda. Si es falso, guarda la fuente que lo demuestra.',
      ],
      [
        'Pide la rectificación',
        'Si la respuesta contiene datos personales inexactos sobre ti, tienes derecho a que se rectifiquen sin dilación indebida (art. 16 del RGPD). Escribe a la empresa que ofrece el servicio. El plazo de respuesta es de un mes, según la [AEPD](' +
          derechosAepd +
          ').',
      ],
      [
        'Pide la supresión si procede',
        'También puedes pedir que borren los datos. Indica la respuesta exacta y adjunta tu captura.',
      ],
    ],
    usado: {
      titulo: 'Si no te responden o el daño sigue',
      pasos: [
        [
          'Reclama ante la AEPD',
          'Si no te atienden, presenta una [reclamación](' + reclamarAepd + ') en la sede de la AEPD.',
        ],
        [
          'Mira la protección de tu imagen y tu honor',
          'La [Ley Orgánica 1/1982](https://www.boe.es/buscar/act.php?id=BOE-A-1982-11196) protege el derecho al honor, a la intimidad y a la propia imagen. Si el daño es grave, consulta a un abogado.',
        ],
        [
          'Comunicarlo al registro',
          'Si la información falsa ha causado un daño real y tiene fuentes públicas, puedes [comunicarlo al registro](/avisar/).',
        ],
      ],
    },
    innecesario: [
      'No hace falta demostrar que el sistema «mintió»: basta con que el dato sea inexacto.',
      'No hace falta repetir la pregunta muchas veces: guarda la primera respuesta tal como salió.',
    ],
    fuentes: [
      ['Reglamento general de protección de datos (RGPD), arts. 16 y 77', rgpd],
      ['AEPD · Ejerce tus derechos', derechosAepd],
      ['AEPD · Sede electrónica, reclamaciones', reclamarAepd],
      ['Ley Orgánica 1/1982, de protección del honor, la intimidad y la propia imagen (BOE)', 'https://www.boe.es/buscar/act.php?id=BOE-A-1982-11196'],
    ],
  },
}
