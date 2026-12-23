# Lo que dice el Reglamento de IA y cómo afecta a la web

Notas de la lectura completa del Reglamento (UE) 2024/1689, texto consolidado a 27 de julio de 2026
(con los cambios del Reglamento (UE) 2026/1744 y las correcciones de errores). Leído el 22 de
diciembre de 2026.

Fuente: https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:02024R1689-20260727

Todo texto de la web que hable del Reglamento sale de aquí. Si algo no está en estas notas, se
comprueba en la fuente antes de escribirlo.

## Palabras

- El término oficial en español es **ultrafalsificación** (art. 3.60, tras la corrección de errores).
  «Ultrasuplantación» es la traducción antigua. En la web: «deepfake», y «ultrafalsificación» al citar.
- **Proveedor** (art. 3.3): quien desarrolla el sistema, o lo encarga, y lo pone en el mercado o en
  servicio **con su propio nombre o marca**.
- **Responsable del despliegue** (art. 3.4): quien usa el sistema bajo su autoridad, **salvo uso
  personal no profesional**.
- **Incidente grave** (art. 3.49): muerte o daño grave a la salud; alteración grave e irreversible de
  infraestructuras críticas; incumplimiento de obligaciones del Derecho de la Unión que protegen
  derechos fundamentales; daños graves a la propiedad o al medio ambiente.

## A quién no alcanza

- **Particulares en su vida privada** (arts. 2.10 y 3.4). Quien hace un deepfake por su cuenta no es
  responsable del despliegue: no le obligan ni el artículo 50 ni el artículo 5. Le alcanzan el Código
  Penal, la protección de datos y el derecho al honor y a la propia imagen. La web no puede decir que
  un particular «incumple el Reglamento de IA».
- Uso militar, de defensa o de seguridad nacional (art. 2.3).
- Investigación científica como única finalidad (art. 2.6).
- El software libre queda fuera **salvo** alto riesgo, artículo 5 y artículo 50 (art. 2.12).

## Calendario exacto (arts. 111 y 113)

| Desde | Qué se aplica |
|---|---|
| 2-2-2025 | Capítulos I y II: definiciones, alfabetización (art. 4) y prácticas prohibidas (art. 5) |
| 2-8-2025 | Modelos de uso general (cap. V), gobernanza (cap. VII), sanciones (cap. XII, menos el art. 101) y confidencialidad (art. 78) |
| 2-8-2026 | El resto, incluidos los arts. 50, 73, 85, 86 y 87 |
| 2-12-2026 | Prohibiciones nuevas del art. 5.1 b bis) y b ter). Marcado legible por máquina (art. 50.2) para los sistemas que ya estaban en el mercado antes del 2-8-2026 |
| 2-8-2027 | Modelos de uso general anteriores al 2-8-2025. Espacio controlado de pruebas nacional |
| 2-12-2027 | Alto riesgo del anexo III (art. 6.2) |
| 2-8-2028 | Alto riesgo del anexo I (art. 6.1) |
| 2-8-2030 | Sistemas de alto riesgo destinados a autoridades públicas que ya estaban en uso |

### Dos matices que la web tiene que contar

1. **El deber de notificar incidentes (art. 73) es de los proveedores de sistemas de alto riesgo.** El
   artículo se aplica desde el 2-8-2026, pero las reglas que dicen qué es alto riesgo (cap. III,
   sección 1) no se aplican hasta el 2-12-2027 o el 2-8-2028. No se puede escribir «desde agosto de
   2026 hay que notificar los incidentes de IA» sin explicar esto. Lo mismo pasa con el derecho a una
   explicación del art. 86, que depende del anexo III.
2. **Los sistemas de alto riesgo anteriores a esas fechas** solo quedan sujetos si después cambian de
   forma significativa su diseño (art. 111.2). Excepción: los destinados a autoridades públicas, que
   deben cumplir antes del 2-8-2030.

## Notificación de incidentes (art. 73)

Fuente de apoyo: [Guía 14. Notificación de incidentes graves](https://aesia.digital.gob.es/storage/media/14-guia-gestion-de-incidentes.pdf),
de la AESIA, versión 2.0 de 17-7-2026, adaptada al Ómnibus digital, CC BY 4.0. No es vinculante, y ella misma lo dice.
Confirma los plazos de abajo.

- Qué: «un incidente o defecto de funcionamiento de un sistema de IA que, directa o indirectamente, tenga alguna de
  las siguientes consecuencias» (art. 3.49). Incluye las consecuencias indirectas.
- Quién: el proveedor. El responsable del despliegue avisa primero al proveedor y después a la
  autoridad (art. 26.5). Si no consigue contactar con el proveedor, notifica
  el propio responsable del despliegue (art. 26.5).
- Plazos desde que se conoce: **15 días** en general; **2 días** si es una infracción generalizada o
  afecta a infraestructura crítica; **10 días** si hay una muerte. Cabe un primer aviso incompleto.
- Los sistemas que supervisa la Oficina de IA se notifican a la Oficina (art. 75.1 bis).
- **Aparte, y ya en vigor desde el 2-8-2025:** el proveedor de un modelo de uso general con riesgo
  sistémico comunica sus incidentes graves a la Oficina de IA «sin demora indebida» (art. 55.1 c).
- **Nada obliga a publicar esos avisos.** El art. 78 obliga a la confidencialidad. Es la razón de ser
  del registro.

## Prácticas prohibidas (art. 5) y nuestros casos

- **Imágenes, vídeos o audios íntimos sin consentimiento (b bis) y abuso sexual infantil (b ter)**, desde el 2-12-2026:
  - Se prohíbe poner en el mercado un sistema cuya finalidad sea esa, o que lo haga de forma
    previsible y reproducible sin medidas de seguridad razonables (art. 5.1 bis a).
  - Se prohíbe usarlo para eso **al responsable del despliegue** (art. 5.1 bis b). Un particular no lo
    es. En los casos de menores que desnudan a compañeras con una aplicación, lo prohibido por el
    Reglamento es **la aplicación**; lo que hacen ellos lo juzgan otras leyes.
  - Los hechos anteriores al 2-12-2026 no incumplían esta prohibición cuando ocurrieron.
- **Reconocimiento facial en directo en espacios públicos (h)**: la prohibición es solo «con fines de
  garantía del cumplimiento del Derecho», o sea, para la policía. El de un supermercado no entra aquí:
  se juzga con el RGPD, y es identificación biométrica remota del anexo III.
- **Emociones en el trabajo y en centros educativos (f)**: prohibido salvo motivo médico o de seguridad.
- **Predecir delitos solo por el perfil (d)**: prohibido. No lo está el apoyo a una valoración humana
  basada en hechos objetivos.
- **Verificación biométrica** (uno a uno, confirmar que alguien es quien dice ser) está excluida del
  alto riesgo (anexo III, punto 1 a).

## Alto riesgo (anexo III) y nuestros casos

- Punto 1: identificación biométrica remota, categorización, emociones.
- Punto 3: educación. Incluye vigilar exámenes (d).
- Punto 4: empleo. Selección, reparto de tareas, evaluación, despido.
- Punto 5: prestaciones públicas (a), solvencia salvo fraude (b), seguros de vida y salud (c),
  llamadas de emergencia y triaje (d).
- Punto 6: policía. Riesgo de ser víctima (a), riesgo de reincidencia (d).
- Punto 7: migración y fronteras.
- Punto 8: justicia (a) y procesos electorales (b).
- Un sistema del anexo III puede no ser de alto riesgo si solo hace una tarea limitada o preparatoria,
  **pero siempre lo es si elabora perfiles de personas** (art. 6.3).
- La web dice «encaja en el alto riesgo del anexo III», nunca «incumple», hasta que se aplique.

## Transparencia (art. 50)

| Apartado | Obliga a | Qué exige | No se aplica si |
|---|---|---|---|
| 50.1 | Proveedor | Que la persona sepa que habla con una IA | Es evidente para alguien razonablemente informado y atento; o está autorizado por ley para perseguir delitos y no es un canal público de denuncia |
| 50.2 | Proveedor | Marca **legible por máquina** en audio, imagen, vídeo y texto sintéticos | Solo ayuda a la edición estándar o no altera sustancialmente lo que se le da |
| 50.3 | Responsable del despliegue | Avisar a quien se expone a reconocimiento de emociones o categorización biométrica | Autorizado por ley para perseguir delitos |
| 50.4, 1.º | Responsable del despliegue | Hacer público que un **deepfake** está generado o manipulado | Autorizado por ley para perseguir delitos. En obras claramente artísticas, satíricas o de ficción basta un aviso que no estropee la obra |
| 50.4, 2.º | Responsable del despliegue | Avisar de que un **texto sobre asuntos de interés público** es de IA | Hubo revisión humana o control editorial y alguien asume la responsabilidad editorial |
| 50.5 | Los dos | Aviso claro y distinguible, como tarde en la primera interacción o exposición, y accesible | |

De las Directrices de la Comisión sobre el artículo 50 (C/2026/6005, DOUE de 12-11-2026,
https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=OJ:C_202606005):

- No basta con decirlo en las condiciones generales, en la URL o en la documentación (punto 38).
- No basta con llamarlo «asistente» ni con «este sitio usa IA» (punto 38).
- Suele bastar **un** aviso destacado antes de empezar. En contextos delicados (salud, finanzas,
  seguros, reclamaciones, menores, mayores) pueden hacer falta recordatorios (punto 40).
- Si se le pregunta si es una IA, tiene que decirlo (punto 40).
- Un deepfake no necesita retratar a alguien concreto: basta con que parezca alguien o algo que podría
  existir (punto 113). Un dragón no lo es.
- Lo generado antes del 2-8-2026 no hay que etiquetarlo. El texto generado antes y publicado después, sí
  (punto 154).

**Lo que la web tiene que aclarar:** no toda imagen hecha con IA necesita etiqueta visible. La visible
es para los deepfakes; la marca del 50.2 no se ve a simple vista.

## Denunciar (arts. 85 a 87)

- **Cualquiera** que tenga motivos para creer que se ha infringido el Reglamento puede reclamar ante la
  autoridad de vigilancia del mercado (art. 85). No hace falta ser la persona afectada.
- El Reglamento no fija plazo de respuesta ni garantiza una sanción: las reclamaciones «se tendrán en
  cuenta».
- **Quién supervisa qué:**
  - La **Oficina de IA** de la Comisión, en exclusiva, cuando el modelo y el sistema son del mismo
    proveedor, o cuando la IA es o va dentro de una plataforma o un buscador de muy gran tamaño
    (art. 75.1). Solo respecto del proveedor; el responsable del despliegue entra si es también el
    proveedor.
  - La autoridad de protección de datos, u otra con las mismas garantías, para el alto riesgo en
    policía, fronteras, justicia y procesos democráticos (art. 74.8).
  - El supervisor financiero para el alto riesgo de bancos y aseguradoras ligado a esos servicios
    (art. 74.6).
  - En lo demás, la autoridad que designe el país. En España, la AESIA.
- **Quien trabaja en la empresa** tiene la protección de la Directiva (UE) 2019/1937 (art. 87). En
  España, la Ley 2/2023.

## Multas (art. 99)

- Prácticas prohibidas: hasta 35 millones o el 7 % del volumen de negocios mundial.
- Transparencia (art. 50) y obligaciones de alto riesgo: hasta 15 millones o el 3 %.
- Información inexacta a la autoridad: hasta 7,5 millones o el 1 %.
- Se aplica la cifra **mayor**; en pymes y pequeñas empresas de mediana capitalización, la **menor**.
- El régimen sancionador lo fija cada país (art. 99.1), y también si se multa a las administraciones
  (art. 99.8). España no tiene aprobada esa ley.

## Considerandos del Reglamento (UE) 2026/1744 (leídos enteros, 47)

- 12: «Realista» se refiere a que la cara, la voz o el cuerpo resulten creíbles, no al contexto. Las
  caricaturas y los cuerpos físicamente imposibles quedan fuera. La generación accidental no es «uso»
  prohibido.
- 15 y 16: la prohibición no impide la vía penal ni las acciones por imagen, intimidad y dignidad.
- 31: la competencia exclusiva de la Oficina de IA llega al proveedor y a los responsables del
  despliegue de su misma empresa. **Los demás responsables del despliegue siguen bajo la autoridad
  nacional**: quien publica un deepfake hecho con una herramienta ajena se denuncia en España.
- 38: el plazo hasta el 2-12-2026 para el marcado del 50.2 era solo para sistemas anteriores al
  2-8-2026.
- 39: para la excepción del art. 111.2 cuenta la fecha en que se introdujo la **primera unidad** de ese
  tipo y modelo de sistema.

## Considerandos del Reglamento (UE) 2024/1689

Leídos: 132 a 172.

- 132: al valorar si es «evidente» que se habla con una IA, cuentan la edad y la discapacidad del
  público al que llega. Los avisos van en formatos accesibles.
- 133: el marcado del 50.2 puede ser marca de agua, metadatos, firma criptográfica o registro. No tiene
  que verse a simple vista.
- 134: el aviso de un deepfake es una **etiqueta** clara y distinguible. No limita la sátira ni el arte.
- 136: que falte la etiqueta no convierte el contenido en ilícito, ni al revés. La plataforma decide
  sobre la retirada según las leyes de contenido (DSA, art. 16), no según el Reglamento de IA.
- 137: cumplir el aviso no hace lícito el uso.
- 156: la mayoría de los sistemas de IA no tienen obligaciones específicas en el Reglamento. La autoridad
  puede actuar sobre cualquiera que presente un riesgo.
- 170: la reclamación se suma a las vías que ya existen; no las sustituye.
- 171: el derecho a una explicación exige que la decisión se base **principalmente** en el sistema.

Leídos: 1 a 69.

- 9, 10, 45: consumo, datos, igualdad y trabajo siguen aplicándose enteros. Por eso casi todos nuestros
  casos se han resuelto por esas vías y no por el Reglamento de IA.
- 11: la responsabilidad de las plataformas sigue en la DSA.
- 12: **no es «sistema de IA» el programa que solo ejecuta reglas escritas por personas.** Un algoritmo de
  reglas puede estar en el registro como decisión automatizada, pero la ficha no lo llama IA del Reglamento.
- 15, 17, 54: comprobar que alguien es quien dice ser, para entrar en un local, un servicio o un
  dispositivo, no es identificación biométrica remota ni alto riesgo. Buscar una cara entre muchas sí.
- 18: detectar cansancio no es reconocer emociones.
- 19: tiendas, bancos, gimnasios y estadios son espacios de acceso público. Una oficina, no.
- 29: en la manipulación prohibida no hace falta intención de dañar.
- 38, 39: fuera de la policía, el reconocimiento facial en tiempo real no lo prohíbe el art. 5; lo frena el
  art. 9 del RGPD, y ya hay prohibiciones de autoridades de datos por eso.
- 42: se prohíbe predecir delitos **solo** con perfil o personalidad. Con hechos objetivos y valoración
  humana no entra en la prohibición.
- 53: excepciones al alto riesgo (tarea limitada, mejora de algo humano, detectar desvíos, tarea
  preparatoria). Nunca valen si hay elaboración de perfiles.
- 56: vigilar exámenes es alto riesgo. 57: también repartir tareas o evaluar a repartidores de plataforma.
- 58: ayudas públicas, solvencia y triaje de urgencias son alto riesgo; detectar fraude financiero no.
- 59: los sistemas de Hacienda y Aduanas en trámites administrativos no cuentan como «policiales».
- 61: el alto riesgo en justicia es el sistema que ayuda al **juez** a interpretar hechos y ley. No alcanza
  al abogado que cita sentencias inventadas.
- 63: ser de alto riesgo no significa que el uso sea lícito.

Leídos: 70 a 131 y 173 a 180. Con esto quedan leídos los 180.

- 73: una coincidencia biométrica de alto riesgo la confirman dos personas antes de actuar.
- 84: quien pone su marca en un sistema de alto riesgo, o le cambia la finalidad, pasa a ser proveedor.
- 91, 93: el usuario profesional de un sistema de alto riesgo debe avisar a la persona de que se usa con ella
  y de su derecho a una explicación.
- 92: la empresa avisa a la plantilla antes de usar alto riesgo en el trabajo.
- 96: la Administración, los servicios públicos privados, la banca y los seguros evalúan antes el impacto
  en derechos fundamentales y lo notifican a la autoridad.
- 105 a 108: el Reglamento no resuelve los pleitos de derechos de autor. Obliga a tener una política y a
  publicar un resumen de los datos de entrenamiento.
- 115: el proveedor de un modelo de uso general con riesgo sistémico comunica sus incidentes graves a la
  Comisión y a las autoridades nacionales «sin demora indebida».
- 118: en las grandes plataformas, los riesgos de la IA integrada pasan primero por la DSA.
- 131: habrá una base de datos europea pública de sistemas de alto riesgo. La parte policial y migratoria
  no será pública.
- 177: 2-8-2030 es el límite para los sistemas de alto riesgo que ya usaba la Administración.
