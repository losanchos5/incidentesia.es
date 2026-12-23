# incidentesIA.es · especificación

Registro público de incidentes de inteligencia artificial en España. Lo que la web dice del Reglamento de IA
sale de [REGLAMENTO.md](REGLAMENTO.md). Parte del código de
[brechas.es](https://github.com/midudev/brechas.es) (MIT, © Miguel Ángel Durán). Se conserva `LICENSE` con su
aviso y se le da crédito en el pie de página. No se usan su nombre, su huella, sus logotipos de medios ni sus
textos personales (manifiesto, responsable).

El nombre y el dominio de trabajo (`incidentesia.es`) salen de un único módulo, `src/data/sitio.ts`.

## Qué entra en el registro

**Definición.** Un incidente de IA es un daño causado por el funcionamiento o el uso de un sistema de inteligencia
artificial. Si se filtran datos sin que intervenga una IA, es una brecha de seguridad y no entra en este registro.

1. **Entra** un caso ya ocurrido en el que un sistema de IA o de decisión automatizada tiene un papel determinante en
   un perjuicio concreto a personas de España, o en la vulneración de un derecho declarada por una autoridad. También
   una sanción de un tribunal o del Poder Judicial por el uso que se hizo de la IA en un proceso, y un error
   reconocido por un organismo que afecte a la salud.
2. **Fuera de España** entra si una autoridad española actuó, si la decisión europea obliga aquí o si consta el número
   de afectados en España.
3. **No entran** los errores de chatbots sin consecuencias, los bulos desmentidos, las averías ni una denuncia que
   ninguna autoridad ha resuelto. Una investigación abierta por una autoridad puede entrar, y se rotula así
   (`respaldo = abierta`).
4. Si es dudoso que sea IA según el artículo 3.1 del Reglamento (UE) 2024/1689 (por ejemplo, reglas fijas como
   BOSCO), entra con `dudosa_ia = 1`.
5. Hay al menos una **fuente pública abierta y comprobada**. Preferencia: resolución oficial (AEPD, CENDOJ, BOE,
   autoridad) > comunicado de la entidad > medio de comunicación conocido. Nunca blogs comerciales como única fuente.
6. **Nunca nombres de personas físicas**, ni iniciales, ni datos que las identifiquen: ni víctimas, ni menores, ni
   abogados, ni jueces, ni políticos. Se nombran empresas, organismos y sistemas. La dirección web de una
   fuente puede llevar un nombre que puso el medio solo si es el de un cargo o una figura pública.
7. Se atribuye siempre: «según la AEPD», «según publicó El País». Lo que no es firme se dice («recurrida»,
   «investigación abierta»). Nada de adjetivos.

### Criterios editoriales (página `/criterios/`, con texto propio)
- **Selección parcial.** El registro se actualiza a mano. Que una entidad no aparezca no significa que nunca haya
  tenido un incidente, y que aparezca no significa que haya incumplido la ley.
- **Fecha.** La de la publicación o resolución citada. Si se conoce el día del incidente, también se indica.
- **Un caso, una ficha.** Las novedades de un mismo caso se agrupan; los incidentes distintos se cuentan aparte.
- **Contraste.** Resoluciones, comunicados y prensa. La ficha distingue lo confirmado, lo denunciado y lo recurrido.
- **Sanciones.** Solo si una fuente las documenta.
- **Casos que nos cuentan.** En IA casi ninguna entidad avisa a los afectados, así que la captura de una persona no
  basta por sí sola. Se publica si (a) hay un documento de la propia entidad (carta, correo, respuesta a una
  reclamación) o (b) el registro reproduce el error, y entonces es una prueba propia. En las fuentes figura como
  «Documento aportado por una persona afectada», sin enlace: no se publica el documento ni quién lo aportó.
- **Cambios en la ficha.** Se anota un cambio cuando una novedad o una corrección altera lo que la ficha dice del caso
  (recurso, sentencia, pago, retirada del sistema, un dato corregido). No se anotan erratas ni enlaces. Una nota no nombra
  a personas.
- **Rectificación.** Cualquier entidad o persona puede pedir una corrección. Se responde en 7 días, se corrige lo que
  no se sostenga con la fuente y la ficha recoge la versión de la entidad si la envía.

## Proyecto abierto
Mismo espíritu que brechas.es: código abierto, licencia MIT, sin patrocinadores, y cualquiera puede revisarlo, corregir
un error o proponer un incidente.
- **Código y casos con la misma licencia, MIT.** Las fichas están en `datos/casos/*.json`, en el propio repositorio:
  cualquiera puede compilar la web entera sin credenciales y ver qué cambió en cada ficha y cuándo. El SQL de los casos no
  se versiona: `bun run datos` lo genera desde los JSON y reemplaza el registro entero en D1.
- **Tres formas de colaborar.** (1) Incidencia de GitHub con una plantilla: proponer un incidente o corregir una ficha.
  (2) Propuesta de cambio sobre el JSON, que valida `scripts/validar-casos.mjs`. (3) Formulario cifrado de `/avisar/`,
  sin cuenta ni nombre.
- **Mismas reglas para todos.** Una propuesta necesita fuente pública y cumple los criterios de inclusión. Nadie paga por
  aparecer ni por no aparecer. Una entidad puede pedir una corrección por la misma vía que cualquiera.
- **GitHub es público.** Las plantillas avisan de que no se escriban nombres de personas ni datos personales. Lo
  confidencial va por el formulario cifrado.
- Repositorio: https://github.com/losanchos5/incidentesia.es. Los enlaces salen de `sitio.repositorio`; con `null` no se muestran.

## Tono
La web es institucional y sobria. La referencia es brechas.es: describe hechos, derechos y trámites.
- **Sin reclamo.** Nada de «lo más fácil», «ojo», «qué esperar», «a qué puerta ir» ni preguntas en los títulos.
- **Títulos** nominales o en infinitivo: «Presentar una denuncia», «Autoridades competentes».
- **Persona.** De tú en las guías, como brechas.es. Impersonal en Denuncias, Calendario, Criterios y Estadísticas. En
  el manifiesto habla el registro («a qué se compromete», «qué pedimos») y firma el autor, en primera persona.
- **Palabras.** `Incidente` es el caso del registro. `Posible incumplimiento` o `infracción` se dice de una norma.
  `Error` es el del sistema. No se usa «fallo» para ninguna de las tres cosas. `Denuncia` es la palabra corriente; el
  artículo 85 la llama «reclamación», y así figura en el escrito.
- **Medida.** Ni alarma ni ironía. Se dice lo que consta y quién lo dice.

## Tablas

Se renombran las de brechas.es. La clave de un incidente sigue siendo `(entidad, fecha)` y su URL
`/incidente/<entidad>-<fecha>/`.

### `entidades` (antes `empresas`)
Igual que antes: `id` (solo `[a-z0-9]`), `nombre`, `sector`, `ibex35`, `gran_empresa`, `publica`
(`empresa` | `organismo` | null), `participacion_publica`, `privacidad` (correo de protección de datos publicado).

La entidad es quien **usa u ofrece** el sistema implicado, nunca quien investigó, verificó o juzgó el caso: aparecer
como entidad señala responsabilidad. Si no se conoce o es una persona, se usa una entidad genérica:
- `sinidentificar` · «Herramienta sin identificar» · Tecnología
- `abogacia` · «Abogacía» · Justicia (escritos de abogados con citas inventadas)
- `judicatura` · «Judicatura» · Justicia (resoluciones o escritos de jueces hechos con IA)
- `particulares` · «Particulares» · Tecnología (una persona concreta, sin nombrarla)

La carta de la ficha cita el RGPD y no vale para datos de policía y prisiones (Ley Orgánica 7/2021). `ofreceCarta` la
quita en las genéricas y en Interior; una entidad nueva de ese tipo se añade ahí.

Las genéricas no cuentan como entidades en los totales, ni en «reiteradas», ni salen en `/mis-entidades/`.

La lista de incidentes las separa con un filtro de grupo, último segmento de la URL: `/incidentes/con-entidad/` y
`/incidentes/sin-entidad/` (las genéricas). La portada abre en «Con entidad»; escribir en el buscador pasa a «Todos».
En los casos de una genérica, un icono del primer daño sustituye a la inicial. El grupo no existe en `/entidades/`.

### `sistemas` (antes `origenes`)
`id`, `nombre` («ChatGPT»), `proveedor` («OpenAI», o null si no consta), `descripcion` (una frase).

### `incidentes` (antes `brechas`)
| Columna | Antes | Contenido |
|---|---|---|
| `entidad` | `empresa` | |
| `fecha` | igual | Día en que se hizo público (primera publicación o resolución citada) |
| `tipo` | nueva | `incidente` o `prueba` (prueba propia del registro) |
| `gravedad` | `riesgo` | `Muy alta`, `Alta`, `Media`, `Baja` |
| `resumen` | igual | Máx. 42 caracteres: el daño, no la noticia |
| `titulo` | igual | Máx. 90 caracteres, sin punto final |
| `hechos` | igual | 2 a 5 frases con atribución |
| `afectados` | `datos` | A quién afectó y cómo. Si no consta la cifra, se dice |
| `respuesta` | igual | Qué hizo la entidad o la autoridad |
| `consejo` | igual | Qué puede hacer alguien a quien le pase lo mismo |
| `revision` | igual | Día de la última revisión editorial. Obligatorio, no anterior a `fecha` |
| `revisar` | igual | Día en que hay que volver a mirarlo, o null si está claro |
| `danos` | `expuestos` | Lista separada por comas, ver abajo |
| `ocurrido` | `incidente` | Primer día del incidente, solo si una fuente da el día exacto |
| `sistema` | `origen` | Referencia a `sistemas`, o null |
| `supuesto` | nueva | Letra del artículo 3.49 si encajaría como incidente grave: `a` muerte o daño grave a la salud, `b` infraestructura crítica, `c` derechos fundamentales, `d` daño grave a la propiedad o al medio ambiente. Null si no |
| `ambito` | nueva | Lectura editorial del **tipo de sistema o de uso** con el Reglamento de hoy, aunque el caso sea anterior: `prohibida` (art. 5), `alto` (art. 6 y anexos I y III), `transparencia` (art. 50), `general` (modelo de uso general), `minimo` (ninguno encaja con claridad). **No dice que nadie lo incumpliera** ni valora si el sistema del caso entra en la norma, y la ficha lo aclara. Con `dudosa_ia = 1` el texto va en condicional. En los desnudos falsos, `prohibida` se refiere a la aplicación (art. 5.1 b bis, desde el 2 dic 2026), no a la persona que la usó. Los accesos biométricos con registro previo son `minimo`: el anexo III.1 solo cubre la identificación remota |
| `dudosa_ia` | nueva | 1 si puede no ser IA según el art. 3.1 |
| `respaldo` | nueva | Qué sostiene el caso, el más fuerte que tenga. Obligatorio. No mide la gravedad ni dice que la decisión sea firme. Siete valores y rótulos: `sentencia` «Sentencia» (un tribunal juzgó los hechos o confirmó la decisión de una autoridad), `resolucion` «Resolución» (una autoridad, o un tribunal o el Poder Judicial que sanciona, resolvió), `auditoria` «Auditoría» (un informe de control o auditoría constató el problema), `policial` «Investigación policial» (un cuerpo policial investigó y lo comunicó; no es una condena), `reconocido` «Reconocido por la entidad», `periodistica` «Investigación periodística» (un medio lo comprobó y publicó sus pruebas), `abierta` «Investigación abierta» (una autoridad investiga y no ha resuelto). Regla del rótulo: si `respaldo = resolucion` y la sanción del caso es una `multa`, el rótulo es «Multa» (`rotuloRespaldo` en `registro.ts`). La ficha lo muestra junto a la gravedad y la ficha de cada entidad, en cada caso; las listas, no |

Desaparecen `deteccion`, `aviso` y `proveedor_anonimo`.

**`cambios`** no es una columna: está solo en el JSON de `datos/casos/` y en la descarga, no en D1. Es opcional. Lista de
pares `[día, nota]` con las novedades y correcciones de la ficha. El día es el de la revisión que publica el cambio, no el
del hecho, que se dice en la nota si importa. Van en orden creciente y sin repetir, entre `fecha` y `revision`. La nota
tiene de 1 a 200 caracteres, sin espacios en los extremos, y acaba en punto. El canal RSS da como novedad el cambio cuyo día
coincide con `revision`.

### `danos` (categorías, de más a menos delicada; cada una tiene guía)
| Clave | Nombre | Ruta |
|---|---|---|
| `fisico` | Daño a la salud (física o mental) | `/guias/dano-fisico/` |
| `suplantacion` | Deepfake o voz clonada | `/guias/deepfake/` |
| `discriminacion` | Discriminación | `/guias/discriminacion/` |
| `decision` | Decisión automatizada | `/guias/decision-automatica/` |
| `vigilancia` | Reconocimiento facial y vigilancia | `/guias/vigilancia/` |
| `datos` | Datos expuestos o alterados | `/guias/datos/` |
| `estafa` | Estafa con IA | `/guias/estafa/` |
| `invento` | Información inventada | `/guias/informacion-inventada/` |

### `sanciones` y `fuentes`
Igual que antes, con `entidad` en lugar de `empresa`. `autoridad` puede ser un tribunal.

- Solo se registra una sanción **dictada contra la entidad de la ficha**. Una sentencia sobre otra cosa (el acceso al
  código de BOSCO) o contra una persona distinta va en `respuesta`.
- `tipo`: `multa`, `infraccion`, `apercibimiento`, `resolucion` o `cautelar` (medida provisional, no es una sanción).
- `importe`, obligatorio en las multas, en euros enteros.
- `estado`, obligatorio en las multas: `pagada`, `confirmada` (un tribunal rechazó el recurso), `anunciada` (la entidad
  anunció que recurrirá), `recurrida`, `suspendida` o `noconsta`. La web lo muestra junto a cada importe, y el total
  separa las pagadas o confirmadas de las recurridas, suspendidas o con recurso anunciado.
- Una multa de la Comisión Europea (`autoridad = 'Comisión Europea'`) por hechos de toda la UE se lista en `/sanciones/`
  de mayor a menor, pero no suma en ninguna tarjeta de totales ni en el número de multas; la página lo explica en una
  frase si hay alguna. La regla está en `totalesMultas` (`registro.ts`).

## Gravedad
- **Muy alta.** Muerte o daño grave a la salud, imágenes sexuales falsas, menores afectados, o pérdida de libertad o de
  una prestación esencial.
- **Alta.** Vulneración de derechos fundamentales, discriminación, vigilancia biométrica sin base legal o pérdida
  económica importante.
- **Media.** Información falsa o decisión errónea con efectos reales pero limitados o corregidos.
- **Baja.** Error comprobado sin daño constatado.

## Pruebas propias
Además de recopilar, el registro pone a prueba sistemas públicos. Una prueba se guarda en `incidentes` con
`tipo = 'prueba'`, lleva la etiqueta «Prueba propia» en listas y ficha, y no cuenta como incidente en las cifras.

Método que explica `/pruebas/`:
1. Solo sistemas abiertos al público, usados como cualquier persona. Sin saltarse accesos, sin forzar cuentas ni
   medidas de seguridad, sin saturar el servicio y sin datos personales reales.
2. El guion se publica antes de probar: preguntas exactas, respuesta correcta y su fuente oficial.
3. Cada pregunta se repite al menos 5 veces en sesiones nuevas. Se anotan fecha, versión visible y aciertos.
4. Se guarda captura de cada respuesta.
5. Se avisa a la entidad y se le dan 15 días para contestar antes de publicar. Si el error es de seguridad, se
   sigue una divulgación coordinada y no se publican los detalles que permitan explotarlo.
6. Se publica también cuando el sistema acierta.

## Denuncias (página `/denunciar/`)
Informa de qué se puede denunciar y cómo se presenta. El contenido legal sale de `docs/REGLAMENTO.md`; los canales, de
la tabla de abajo.

Título: **«Presentar una denuncia»**. Título del documento: «Cómo presentar una denuncia por incumplimiento del
Reglamento de IA».

Orden de la página:
1. **Qué se puede denunciar.** Todas las materias al mismo nivel, sin decir cuál es más sencilla:
   - *Obligaciones de transparencia* (art. 50, desde el 2-8-2026): cuatro supuestos, cada uno con sujeto obligado,
     obligación, excepciones y autoridad.
   - *Prácticas prohibidas* (art. 5, desde el 2-2-2025; letras b bis y b ter, desde el 2-12-2026): las diez letras,
     resumidas.
   - *Sistemas de alto riesgo* (anexos I y III): obligaciones aún no aplicables, con sus fechas. Hasta entonces, las
     vías son las de la tabla.
   - *Otras normas*: datos personales, consumo, contenidos ilícitos, delitos. Remite a la tabla.
2. **Supuestos no incluidos.** Lo que hace un particular en su vida privada, una imagen de IA que no engaña, lo
   generado antes del 2 de agosto de 2026, un chatbot cuando es evidente, un texto revisado por una persona.
3. **Documentación recomendada.** Captura completa con la dirección visible, día y hora. En un chatbot, desde antes del
   primer mensaje, y su respuesta a la pregunta de si es una IA.
4. **Modelo de escrito.** Funciona entero en el navegador: no se envía ni se guarda nada. Produce un texto para copiar o
   para abrir en el correo. Afirma solo lo que la persona ha escrito.
5. **Autoridades competentes.** La tabla de abajo.
6. **Tramitación.** El artículo 85 dice que las reclamaciones se tienen en cuenta en la vigilancia del mercado y se
   tramitan por el procedimiento de cada autoridad. No fija plazo ni garantiza una sanción. En España falta la ley que
   fija el régimen sancionador. No da derecho a una indemnización.

| Supuesto | Autoridad o canal | Enlace |
|---|---|---|
| Incumple el Reglamento de IA y no es de los de la fila siguiente | AESIA. No tiene formulario propio de denuncias: contacto general o `info@aesia.gob.es` | https://aesia.digital.gob.es/es/contacto |
| Es el asistente de la misma empresa que hizo el modelo, o la IA va dentro de una plataforma o buscador muy grande | Oficina de IA de la Comisión. Pide identificarse; se puede escribir en español | https://digital-strategy.ec.europa.eu/en/policies/ai-act-complaints-tool |
| Trata datos personales o biometría, o decide sola sobre una persona | AEPD, o la autoridad autonómica en su ámbito | https://sedeaepd.gob.es/sede-electronica-web/vistas/infoSede/tramitesCiudadanoReclamaciones.jsf |
| Circulan imágenes sexuales o violentas de alguien sin su permiso | Canal prioritario de la AEPD y Policía o Guardia Civil | https://www.aepd.es/canalprioritario |
| Engaña al vender o contratar | Consumo de la comunidad autónoma o del ayuntamiento; el Ministerio si afecta a varias comunidades o es por internet | https://dsca.sede.gob.es/pagina?id=Denuncias-por-infracciones-de-consumo |
| Una plataforma no atiende el aviso de un contenido ilícito | CNMC, después de avisar a la plataforma. No retira contenidos | https://www.cnmc.es/sectores-que-regulamos/servicios-digitales-dsa/reclamaciones |
| Quien avisa trabaja o ha trabajado en la empresa | Canal de informantes de la Oficina de IA (admite anónimos) y Ley 2/2023 | https://digital-strategy.ec.europa.eu/en/policies/ai-act-whistleblower-tool |

La página no promete resultados, no aconseja sobre un caso concreto y dice que no es asesoramiento jurídico.

## Mapa de la web
| brechas.es | incidentesIA.es |
|---|---|
| `/` | `/` |
| `/brechas/…`, `/brecha/…/` | `/incidentes/…`, `/incidente/…/` |
| `/empresas/…`, `/empresa/…/` | `/entidades/…`, `/entidad/…/` |
| `/mis-empresas/` | `/mis-entidades/` |
| `/proveedores/` | `/sistemas/` (sistemas con incidentes, y los casos de cada uno) |
| `/sanciones/` | `/sanciones/` (multas y resoluciones) |
| `/plazos/` | `/calendario/` (qué obliga ya el Reglamento de IA y desde cuándo) |
| `/estadisticas/` (informes AEPD) | `/estadisticas/` (cifras del propio registro) |
| `/datos/brechas-aepd.csv` y `.json` | `/datos/incidentes.csv` y `.json` |
| `/guias/…` | `/guias/…` (las 8 de arriba) |
| `/manifiesto/`, `/criterios/`, `/avisar/`, `/rss.xml`, `/mcp` | iguales, con textos nuevos |
| sección «en los medios» | se elimina |
| — | `/pruebas/` |
| — | `/denunciar/` |

Filtros de la lista: año, gravedad, sector y reiteradas, como antes, más tipo de daño (`/incidentes/dano-suplantacion/`).

## Calendario del Reglamento (fuente: Reglamento (UE) 2026/1744, art. 1.40, y Reglamento (UE) 2024/1689, art. 113)
- 2 feb 2025: capítulos I y II (prohibiciones del art. 5 y alfabetización).
- 2 ago 2025: modelos de uso general, autoridades y sanciones (según el art. 113). Entre esas obligaciones está
  comunicar los incidentes graves de los modelos con riesgo sistémico (art. 55.1 c).
- 2 ago 2026: aplicación general, incluidos el art. 50 (transparencia), el art. 73 (incidentes graves) y los arts. 85
  a 87 (reclamaciones y explicación).
- 2 dic 2026: nuevas prohibiciones del art. 5.1 b bis) y b ter), y art. 50.2 para sistemas anteriores al 2 ago 2026.
- 2 dic 2027: capítulo III, secciones 1 a 3, para alto riesgo del anexo III.
- 2 ago 2028: lo mismo para alto riesgo del anexo I.
- 2 ago 2030: sistemas de alto riesgo de autoridades públicas anteriores.

El art. 73 obliga solo a proveedores de sistemas de alto riesgo. No se aplazó, pero la clasificación de alto riesgo sí:
hasta diciembre de 2027 su efecto práctico es mínimo. Lo mismo pasa con la explicación del art. 86. Es una lectura
editorial y así se presenta. El proyecto de ley orgánica española (121/000096) caducó el
6 de octubre de 2026.
