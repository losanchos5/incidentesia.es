// Comprueba el registro y, si se indica una URL, el sitio publicado.
import { strict as assert } from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { leerRegistro } from './registro.mjs'
import { enlaceWeb } from '../src/data/enlace-web.ts'
import { claveSector, grupos, ruta } from '../src/data/filtros.ts'
import { danos, danosConGuia, leerDanos } from '../src/data/guias.ts'
import { parecidos } from '../src/data/parecidos.ts'
import { asuntoSupresion, correo, solicitud, supresion } from '../src/data/pregunta.ts'
import { esGenerica, graves, gravedades, ofreceCarta, original, rotuloRespaldo, slug } from '../src/data/registro.ts'
import { sitio } from '../src/data/sitio.ts'
import {
  conMarca,
  descripcionEntidad,
  descripcionIncidente,
  limites,
  resumirHistorial,
  tituloEntidad,
  tituloIncidente,
} from '../src/data/textos.ts'

const { incidentes, entidades, historial, fuentes, sistemas, sanciones } = leerRegistro()
// El dominio de cloudflare.config.ts se escribe a mano (el plugin de Cloudflare no deja importar sitio.ts).
assert(
  readFileSync('cloudflare.config.ts', 'utf8').includes(`'${new URL(sitio.url).hostname}'`),
  'El dominio de cloudflare.config.ts no coincide con sitio.url',
)
const anios = [...new Set(incidentes.map((b) => b.fecha.slice(0, 4)))]
const esPrueba = (b) => b.tipo === 'prueba'
const marcas = (b) => b.revisar || esPrueba(b) || b.dudosa_ia

for (const { id, sector, publica, participacion_publica } of entidades) {
  // Va sin escapar en las direcciones y en los atributos del buscador.
  assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'Identificador de entidad')
  assert(historial.has(id), 'Entidad sin incidentes: ' + id)
  assert(sector !== 'Administración' || publica, 'Falta la etiqueta del sector público en ' + id)
  assert(!publica || !participacion_publica, 'Etiquetas públicas incompatibles en ' + id)
}
// Sin icono en public/logos, las listas dibujan la inicial: no es un error, pero conviene saberlo.
const sinIcono = entidades.filter((e) => !existsSync('public' + original(e.id)) && !esGenerica(e.id))
if (sinIcono.length) console.log(`Sin icono: ${sinIcono.length} entidades (se dibuja su inicial)`)
const etiquetadas = new Set(
  entidades
    .filter((e) => e.ibex35 || e.gran_empresa || e.publica || e.participacion_publica)
    .map((e) => e.id),
)
const documentadas = new Set(fuentes.map(slug))
for (const caso of incidentes) assert(documentadas.has(slug(caso)), 'Faltan fuentes en ' + slug(caso))
// El documento que aporta una persona afectada no se publica ni tiene enlace.
const sinEnlace = 'Documento aportado por una persona afectada'
for (const { url, titulo } of fuentes) {
  if (url) enlaceWeb(url)
  else assert.equal(titulo, sinEnlace, 'Solo puede faltar el enlace en «' + sinEnlace + '»')
}

// Las fuentes de src/fonts solo tienen estos caracteres: los demás saldrían con otra letra.
const sinLetra = /[^\n -~\u00a0¡ª«·º»¿À-ÏÑ-Üß-ïñ-öø-üŒœ–—‘’“”…€]/u
for (const fila of [...entidades, ...incidentes, ...fuentes, ...sistemas])
  for (const texto of Object.values(fila)) {
    const letra = typeof texto === 'string' && texto.match(sinLetra)?.[0]
    assert(!letra, `Falta «${letra}» en las fuentes de src/fonts: ${String(texto).slice(0, 80)}`)
  }

// Daños, fechas y sistema de cada incidente.
const porSistema = new Set(sistemas.map((o) => o.id))
for (const b of incidentes) {
  leerDanos(b.danos)
  for (const dia of [b.ocurrido, b.fecha])
    assert(!dia || new Date(dia).toISOString().startsWith(dia), `Fecha ${dia} en ${slug(b)}`)
  assert(!b.ocurrido || b.ocurrido <= b.fecha, 'Error posterior a la publicación en ' + slug(b))
  assert(!b.sistema || porSistema.has(b.sistema), 'Sistema desconocido en ' + slug(b))
}
for (const id of porSistema)
  assert(
    incidentes.some((b) => b.sistema === id),
    'Sistema sin incidentes: ' + id,
  )
for (const s of sanciones) {
  if (s.url) enlaceWeb(s.url)
  assert(s.tipo !== 'multa' || s.importe, 'Multa sin importe en ' + slug(s))
  assert(!s.importe || !s.pagado || s.pagado <= s.importe, 'Pagó más que la multa en ' + slug(s))
}
// Algunos programas de correo cortan los enlaces más largos.
for (const b of incidentes) {
  const { privacidad } = entidades.find((e) => e.id === b.entidad)
  if (!privacidad) continue
  assert.match(privacidad, /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/, 'Correo de ' + b.entidad)
  for (const { length } of [
    correo(privacidad, solicitud(b.nombre, b.fecha)),
    correo(privacidad, supresion(b.nombre, b.fecha), asuntoSupresion),
  ])
    assert(length <= 2000, `Correo de ${length} caracteres en ${slug(b)}`)
}
// Un nombre mal escrito propone la entidad correcta.
const largo = entidades
  .filter((e) => !esGenerica(e.id) && e.nombre.split(' ')[0].length >= 6)
  .sort((a, b) => b.nombre.length - a.nombre.length)[0]
if (largo) {
  const palabra = largo.nombre.split(' ')[0].toLowerCase()
  const mal = palabra.slice(0, 2) + palabra.slice(3)
  assert(parecidos(mal, entidades).some((e) => e.id === largo.id), 'Sin sugerencia para ' + mal)
}
assert.deepEqual(parecidos('xyzw', entidades), [])

// Sin recortes en Google ni textos repetidos entre páginas.
const titles = new Set()
const descriptions = new Set()
function verificarTextos(title, description, path) {
  assert(title && !titles.has(title), 'Título ausente o duplicado en ' + path)
  assert(description && !descriptions.has(description), 'Descripción ausente o duplicada en ' + path)
  assert(title.length <= limites.titulo, `Título de ${title.length} caracteres en ${path}`)
  assert(
    description.length <= limites.descripcion,
    `Descripción de ${description.length} caracteres en ${path}`,
  )
  titles.add(title)
  descriptions.add(description)
}
for (const b of incidentes)
  verificarTextos(conMarca(tituloIncidente(b)), descripcionIncidente(b), `/incidente/${slug(b)}/`)
for (const { id, nombre } of entidades) {
  const casos = historial.get(id)
  const generica = esGenerica(id)
  verificarTextos(
    conMarca(tituloEntidad(nombre, generica)),
    descripcionEntidad(nombre, casos, resumirHistorial(nombre, casos, generica)),
    `/entidad/${id}/`,
  )
}
console.log(
  `${incidentes.filter((b) => !esPrueba(b)).length} incidentes (y ${incidentes.filter(esPrueba).length} pruebas) de ${entidades.filter((e) => !esGenerica(e.id)).length} entidades`,
)
// Avisa sin fallar: una revisión atrasada no debe impedir publicar.
const hoy = new Date().toISOString().slice(0, 10)
for (const caso of incidentes.filter((b) => b.revisar).sort((a, b) => a.revisar.localeCompare(b.revisar)))
  console.log(
    (caso.revisar <= hoy ? '⚠ Toca revisar ' : 'Por confirmar: ') + slug(caso) + ' · ' + caso.revisar,
  )

// Los que destaca la portada: por gravedad y, dentro de cada nivel, los más recientes primero.
const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
const destacados = graves.gravedades
  .flatMap((gravedad) =>
    incidentes.filter((b) => b.gravedad === gravedad && b.fecha >= desde && !esPrueba(b)),
  )
  .slice(0, graves.cantidad)

const host = process.argv[2]
if (host) {
  const site = sitio.url
  const pedir = (path) => fetch(new URL(path, host), { redirect: 'manual' })
  const contar = (html, patron) => html.match(patron)?.length ?? 0
  const sectorDe = new Map(entidades.map((e) => [e.id, claveSector(e.sector)]))
  // Las entidades de una lista: sin genéricas ni pruebas propias.
  const idsDe = (casos) => new Set(casos.filter((b) => !esPrueba(b) && !esGenerica(b.entidad)).map((b) => b.entidad))
  // Cada filtro tiene su lista de incidentes y su lista de entidades.
  const filtradas = [
    [{}, incidentes],
    ...anios.map((anio) => [{ anio }, incidentes.filter((b) => b.fecha.startsWith(anio))]),
    ...gravedades
      .map((gravedad) => [{ gravedad }, incidentes.filter((b) => b.gravedad === gravedad)])
      .filter(([, casos]) => casos.length),
    ...danos
      .map((dano) => [{ dano }, incidentes.filter((b) => leerDanos(b.danos).includes(dano))])
      .filter(([, casos]) => casos.length),
    ...[...Map.groupBy(incidentes, (b) => sectorDe.get(b.entidad))].map(([sector, casos]) => [
      { sector },
      casos,
    ]),
  ]
  // Los casos de cada grupo: «sin-entidad» son los de las entidades genéricas.
  const delGrupo = (grupo) => incidentes.filter((b) => esGenerica(b.entidad) === (grupo === 'sin-entidad'))
  const listas = new Map([
    // La portada abre en los casos con entidad.
    ['/', Math.min(10, delGrupo('con-entidad').length)],
    ...filtradas.flatMap(([filtros, casos]) => [
      [ruta('incidentes', filtros), casos.length],
      ...(idsDe(casos).size ? [[ruta('entidades', filtros), idsDe(casos).size]] : []),
    ]),
    // Los grupos solo existen en la lista de incidentes.
    ...grupos.map((grupo) => [ruta('incidentes', { grupo }), delGrupo(grupo).length]),
    ...entidades.map(({ id }) => [`/entidad/${id}/`, historial.get(id).length]),
  ])
  const paginas = [
    ...listas.keys(),
    ...incidentes.map((b) => `/incidente/${slug(b)}/`),
    '/manifiesto/',
    '/criterios/',
    '/estadisticas/',
    '/avisar/',
    '/guias/',
    ...danos.map((dano) => danosConGuia[dano].ruta),
    '/mis-entidades/',
    '/calendario/',
    '/pruebas/',
    '/denunciar/',
    '/sistemas/',
    '/sanciones/',
  ]
  const seguridad = [
    'Content-Security-Policy',
    'Referrer-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Permissions-Policy',
    'Strict-Transport-Security',
  ]
  // Compara la política de las páginas sin los hashes, el nonce ni el Turnstile del formulario.
  const proteccion = (res) =>
    seguridad.map((nombre) =>
      res.headers
        .get(nombre)
        ?.replace(
          / '(?:nonce|sha256)-[^']+'|(?:; frame-src)? https:\/\/challenges\.cloudflare\.com/g,
          '',
        ),
    )
  const criterios = await pedir('/criterios/')
  const referencia = proteccion(criterios)
  await criterios.body.cancel()
  assert(referencia.every(Boolean), 'Faltan cabeceras de seguridad')

  titles.clear()
  descriptions.clear()
  const robots = await pedir('/robots.txt')
  assert((await robots.text()).includes('Sitemap: ' + site + '/sitemap.xml'))
  // El nonce de Cloudflare ha de cambiar incluso cuando el HTML está en caché.
  const nonce = async () => {
    const res = await pedir('/avisar/')
    const valor = res.headers.get(seguridad[0]).match(/'nonce-([^']+)'/)?.[1]
    await res.body.cancel()
    assert(valor)
    return valor
  }
  assert.notEqual(await nonce(), await nonce())
  // Solo el formulario permite el script antibots.
  const portada = await pedir('/')
  assert(!/nonce-|challenges/.test(portada.headers.get(seguridad[0])))
  await portada.body.cancel()
  // Los lectores de RSS no vuelven a descargar lo que no ha cambiado.
  const canal = await pedir('/rss.xml')
  await canal.body.cancel()
  const repetido = await fetch(new URL('/rss.xml', host), {
    headers: { 'If-None-Match': canal.headers.get('etag') },
  })
  assert.equal(repetido.status, 304)
  // Solo en escritorio se prepara la página siguiente.
  for (const [movil, reglas] of [
    ['?0', '"/precarga.json"'],
    ['?1', null],
  ]) {
    const res = await fetch(new URL('/', host), { headers: { 'Sec-CH-UA-Mobile': movil } })
    await res.body.cancel()
    const recibidas = res.headers.get('speculation-rules')
    assert(recibidas === reglas || (!reglas && !recibidas?.includes('precarga')), 'Precarga ' + movil)
  }
  const precarga = await pedir('/precarga.json')
  assert.equal(precarga.headers.get('content-type'), 'application/speculationrules+json')
  const [{ where }] = (await precarga.json()).prerender
  const excluida = (path) =>
    where.and[1].not.href_matches.some((regla) => new URLPattern(regla, site).test(site + path))
  for (const path of ['/', '/incidentes/', `/incidente/${slug(incidentes[0])}/`])
    assert(!excluida(path), 'Las reglas de precarga excluyen ' + path)
  assert(excluida('/avisar/'))
  const sitemap = await pedir('/sitemap.xml')
  assert.equal(sitemap.status, 200)
  const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)
  assert.deepEqual(urls.sort(), paginas.map((path) => site + path).sort())
  const rss = await pedir('/rss.xml')
  assert.equal(rss.status, 200)
  assert.match(rss.headers.get('content-type') ?? '', /application\/rss\+xml/)
  const rssText = await rss.text()
  const rssItems = [...rssText.matchAll(/<item>/g)].length
  assert.equal(rssItems, Math.min(20, incidentes.length), 'RSS item count')
  const revisadas = incidentes.toSorted((a, b) => b.revision.localeCompare(a.revision)).slice(0, 20)
  assert.equal(contar(rssText, /(Publicado|Prueba propia publicada) el \d/g), rssItems, 'RSS incident dates')
  assert.equal(
    contar(rssText, /Pendiente de novedades/g),
    revisadas.filter((b) => b.revisar).length,
    'RSS pending scope',
  )
  const image = await pedir('/registro.png')
  assert.equal(image.headers.get('content-type'), 'image/png')
  await image.body.cancel()
  const manifest = await pedir('/site.webmanifest')
  assert.equal(manifest.status, 200)
  const { icons } = await manifest.json()
  for (const path of ['/favicon.ico', ...icons.map((icon) => icon.src)]) {
    const icono = await pedir(path)
    assert.equal(icono.status, 200, path)
    assert.match(icono.headers.get('content-type'), /^image\//, path)
    await icono.body.cancel()
  }

  async function verificarPagina(path) {
    const res = await pedir(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    assert.deepEqual(proteccion(res), referencia, 'Cabeceras de seguridad en ' + path)
    for (const [, etiqueta, codigo] of html.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g)) {
      // El script antibots que añade Cloudflare se bloquea a propósito.
      if (codigo.includes('/cdn-cgi/')) continue
      const hash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo)))
      assert(
        res.headers.get(seguridad[0]).includes(hash.toString('base64')),
        `Bloqueado el ${etiqueta} de ${path}`,
      )
    }
    assert(html.includes('lang="es"'), path)
    assert.equal(contar(html, /<h1\b/g), 1, path)
    assert(html.includes(`rel="canonical" href="${site + path}"`), path)
    assert(html.includes('rel="alternate" type="application/rss+xml"'), 'RSS discovery link in ' + path)
    assert(html.includes('<a href="/rss.xml"'), 'RSS footer link in ' + path)
    assert(html.includes(`property="og:url" content="${site + path}"`), path)
    // Las tarjetas no distinguen el grupo: comparten la de /incidentes/.
    const imagen = path === '/' ? '/registro.png' : '/og' + path.replace(/(?:con|sin)-entidad\/$/, '').slice(0, -1) + '.png'
    assert(html.includes(`property="og:image" content="${site + imagen}"`), path)
    assert(html.includes(`name="twitter:image" content="${site + imagen}"`), path)
    for (const tag of ['og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt'])
      assert(html.includes(`"${tag}" content="`), path)
    const preview = await pedir(imagen)
    assert.equal(preview.status, 200, imagen)
    assert.equal(preview.headers.get('content-type'), 'image/png', imagen)
    const bytes = Buffer.from(await preview.arrayBuffer())
    assert.equal(bytes.readUInt32BE(16), 1200, imagen)
    assert.equal(bytes.readUInt32BE(20), 630, imagen)
    assert(!html.includes('noindex'), path)
    // Astro elimina el salto de línea entre un texto y su enlace: sin {' '} quedan pegados.
    const pegado = html
      .replace(/<(script|style|svg|pre|head|button)[\s\S]*?<\/\1>/g, '')
      .match(/[a-záéíóúñ,.;)]<a\b[^>]*>|<\/a>[a-záéíóúñ(«][^<]{0,20}/i)
    assert(!pegado, `Falta un espacio junto a un enlace en ${path}: ${pegado?.[0]}`)
    // Una entidad de HTML, como &amp;, cuenta como un solo carácter.
    const leer = (patron) => html.match(patron)?.[1].replace(/&#?\w+;/g, '&')
    verificarTextos(leer(/<title>(.+?)<\/title>/), leer(/name="description" content="([^"]+)"/), path)
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
    assert(json, path)
    const graph = JSON.parse(json)['@graph']
    const page = graph.find(
      (item) =>
        item.url === site + path && ['WebPage', 'CollectionPage', 'Article'].includes(item['@type']),
    )
    assert(page, path)
    if (path !== '/') {
      const trail = graph.find((item) => item['@type'] === 'BreadcrumbList')
      assert.equal(trail.itemListElement.at(-1).item, site + path)
    }
    if (path.startsWith('/incidente/')) {
      assert.equal(page['@type'], 'Article')
      assert.equal(page.image, site + imagen)
      assert.match(page.dateModified, /^\d{4}-\d{2}-\d{2}$/)
      assert(html.includes('Fuentes'), path)
      const propias = fuentes.filter((fuente) => path === `/incidente/${slug(fuente)}/`)
      const enlaces = propias.filter((fuente) => fuente.url).map((fuente) => fuente.url)
      assert.deepEqual(page.citation ?? [], enlaces, 'Fuentes citadas en ' + path)
      assert.equal(html.includes(`<li>${sinEnlace}</li>`), propias.length > enlaces.length, path)
      const { fecha, revision, cambios } = incidentes.find((b) => path === `/incidente/${slug(b)}/`)
      assert.deepEqual([...html.matchAll(/id="cambio-([\d-]+)"/g)].map(([, dia]) => dia), cambios.map(([dia]) => dia).reverse(), 'Cambios en ' + path)
      assert(html.includes(`Publicado el <time datetime="${fecha}"`), 'Fecha de publicación en ' + path)
      assert(html.includes(`<time datetime="${revision}"`), 'Fecha de revisión en ' + path)
    }
    if (listas.has(path)) {
      const enlaces = path.startsWith('/entidades/') ? /href="\/entidad\//g : /href="\/incidente\//g
      const [cabecera, lista] = path === '/' ? html.split('id="registro"') : ['', html]
      assert.equal(contar(lista, enlaces), listas.get(path), path)
      if (path === '/')
        assert.deepEqual(
          [...cabecera.matchAll(/href="\/incidente\/([^/]+)\/"/g)].map(([, caso]) => caso),
          destacados.map(slug),
          'Incidentes destacados en la portada',
        )
      assert.equal(page.mainEntity.itemListElement.length, listas.get(path), path)
    }
    const etiquetas = contar(html, /class="etiquetas"/g)
    const conEtiquetas = (b) => etiquetadas.has(b.entidad) || marcas(b)
    const [, tipo, entidad] = path.match(/^\/(incidente|entidad)\/([a-z0-9]+)/) ?? []
    if (tipo)
      assert(
        html.includes(`href="${ruta('incidentes', { sector: sectorDe.get(entidad) })}"`),
        'Enlace al sector en ' + path,
      )
    if (tipo === 'incidente') {
      const caso = incidentes.find((b) => path === `/incidente/${slug(b)}/`)
      assert.equal(etiquetas, Number(!!conEtiquetas(caso)), path)
      assert.equal(contar(html, /class="etiqueta pendiente"/g), Number(!!caso.revisar), path)
      assert.equal(contar(html, /class="etiqueta prueba"/g), Number(esPrueba(caso)), path)
      for (const dano of leerDanos(caso.danos))
        assert(html.includes(`href="${danosConGuia[dano].ruta}"`), 'Guía en ' + path)
      // El 017 solo ayuda en las estafas, la suplantación y los datos expuestos.
      assert.equal(
        html.includes('href="tel:017"'),
        /estafa|suplantacion|datos/.test(caso.danos),
        'Teléfono 017 en ' + path,
      )
      const rotulo = rotuloRespaldo(caso.respaldo, sanciones.find((s) => slug(s) === slug(caso)))
      assert(html.includes(`Respaldo: <strong>${rotulo}</strong>`), 'Rótulo de respaldo en ' + path)
      assert(html.includes('href="/denunciar/"'), 'Enlace a /denunciar/ en ' + path)
      assert(html.includes('href="/avisar/"'), 'Enlace para pedir una corrección en ' + path)
      // Las genéricas no ofrecen la carta ni el botón de «mis entidades»; Interior, solo el botón.
      assert.equal(html.includes('id="preguntar"'), ofreceCarta(caso.entidad), 'Carta en ' + path)
      assert.equal(html.includes('data-mia='), !esGenerica(caso.entidad), 'Botón «mis entidades» en ' + path)
    } else if (tipo === 'entidad') {
      // La entidad lleva las suyas en la cabecera y cada caso con marcas, las suyas.
      const abiertos = historial.get(entidad).filter(marcas).length
      assert.equal(etiquetas, Number(etiquetadas.has(entidad)) + abiertos, path)
      assert.equal(contar(html, /Respaldo: /g), historial.get(entidad).length, 'Rótulos de respaldo en ' + path)
      assert.equal(html.includes('id="preguntar"'), ofreceCarta(entidad), 'Carta en ' + path)
      assert.equal(contar(html, /Historial de /g) > 0, !esGenerica(entidad), 'Título en ' + path)
    } else if (path === '/entidades/')
      assert.equal(etiquetas, [...idsDe(incidentes)].filter((id) => etiquetadas.has(id)).length, path)
    else if (path === '/incidentes/')
      assert.equal(etiquetas, incidentes.filter(conEtiquetas).length, path)
    if (path === '/estadisticas/') assert.match(JSON.stringify(page.mainEntity.license), /opensource\.org\/license\/mit/, path)
    // Cada fila enlaza su ficha una sola vez.
    const filas = {
      '/sanciones/': sanciones.length,
      '/sistemas/': incidentes.filter((b) => b.sistema).length,
    }[path]
    if (filas) assert.equal(contar(html, /href="\/incidente\//g), filas, path)
  }

  for (let i = 0; i < paginas.length; i += 4)
    await Promise.all(paginas.slice(i, i + 4).map(verificarPagina))

  // Con la misma gravedad van primero los más recientes, como en el resto de listas.
  const porGravedad = await (await pedir(ruta('incidentes', { orden: 'mayor-gravedad' }))).text()
  assert.deepEqual(
    [...porGravedad.matchAll(/href="\/incidente\/([^/]+)\/"/g)].map(([, caso]) => caso),
    gravedades.flatMap((gravedad) => incidentes.filter((b) => b.gravedad === gravedad)).map(slug),
    'Orden por gravedad',
  )

  // Cada combinación de filtros tiene una sola URL.
  const [primero] = incidentes
  const palabras = primero.resumen.split(' ')
  const palabra = palabras.find((p) => p.length > 3) ?? palabras[0]
  const anio = primero.fecha.slice(0, 4)
  const sector = sectorDe.get(primero.entidad)
  const claveGravedad = ruta('incidentes', { gravedad: primero.gravedad }).split('/')[2].replace('gravedad-', '')
  const combinada = ruta('incidentes', { anio, gravedad: primero.gravedad, q: palabra })
  for (const [origen, destino] of [
    [`/incidentes/?anio=${anio}&gravedad=${claveGravedad}&q=${encodeURIComponent(palabra)}`, combinada],
    [`/incidentes/gravedad-${claveGravedad}/${anio}/?q=${encodeURIComponent(palabra)}`, combinada],
    ['/entidades/?anio=&gravedad=&reiteradas=1&q=', ruta('entidades', { reiteradas: true })],
    [`/incidentes/?anio=&gravedad=&sector=${sector}&q=`, ruta('incidentes', { sector })],
    ['/incidentes/?dano=estafa', ruta('incidentes', { dano: 'estafa' })],
    // El grupo solo existe en los incidentes.
    ['/entidades/con-entidad/', ruta('entidades')],
  ]) {
    const res = await pedir(origen)
    assert.equal(res.status, 301, origen)
    assert.equal(new URL(res.headers.get('location'), host).href, new URL(destino, host).href)
  }
  const busqueda = await (await pedir(combinada)).text()
  assert(busqueda.includes('noindex') && contar(busqueda, /href="\/incidente\//g) > 0)
  // Una búsqueda sin resultados propone nombres parecidos y cómo avisar.
  if (largo) {
    const palabra = largo.nombre.split(' ')[0].toLowerCase()
    const mal = palabra.slice(0, 2) + palabra.slice(3)
    for (const path of [`/incidentes/?q=${mal}`, `/entidades/?q=${mal}`]) {
      const [, vacia] = (await (await pedir(path)).text()).split('id="empty"')
      assert(vacia.includes(`href="/entidad/${largo.id}/"`) && vacia.includes('href="/avisar/"'), path)
    }
  }
  for (const path of [
    '/incidentes/sector-nada/',
    '/incidentes/dano-nada/',
    '/incidentes/con-entidad/con-entidad/',
    '/incidentes/nada/',
    '/incidente/nada-2026-01-01/',
    '/entidad/nada/',
  ])
    assert.equal((await pedir(path)).status, 404, path)

  // Servidor MCP: la búsqueda se compara con el registro.
  const mcp = (cuerpo, headers) =>
    fetch(new URL('/mcp', host), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(cuerpo),
    })
  const llamar = async (method, params) =>
    (await (await mcp({ jsonrpc: '2.0', id: 1, method, params })).json()).result
  const buscar = (argumentos) => llamar('tools/call', { name: 'search_incidents', arguments: argumentos })

  const { tools } = await llamar('tools/list')
  assert.deepEqual(
    tools.map((tool) => tool.name),
    ['search_incidents'],
  )
  const [ultima] = incidentes
  const { structuredContent: ficha } = await buscar({
    entity: ultima.nombre.toUpperCase(),
    dateFrom: ultima.fecha,
    dateTo: ultima.fecha,
  })
  const aviso = ficha.incidents.find((i) => i.url === `${site}/incidente/${slug(ultima)}/`)
  assert(aviso, 'El caso más reciente no sale en /mcp')
  assert.equal(aviso.whatHappened, ultima.hechos)
  assert.equal(aviso.scopePending, !!ultima.revisar)
  assert.equal(aviso.kind, esPrueba(ultima) ? 'test' : 'incident')
  assert.deepEqual(
    aviso.sources.map((fuente) => fuente.url),
    fuentes.filter((fuente) => slug(fuente) === slug(ultima)).map((fuente) => fuente.url || null),
  )
  const altos = incidentes.filter((b) => b.gravedad === 'Alta')
  const { structuredContent: segunda } = await buscar({ severity: 'high', limit: 3, offset: 3 })
  assert.deepEqual(
    segunda.incidents.map((b) => b.url),
    altos.slice(3, 6).map((b) => `${site}/incidente/${slug(b)}/`),
  )
  assert.equal(segunda.nextOffset, altos.length > 6 ? 6 : null)
  // La búsqueda no distingue las tildes.
  const conAcento = incidentes
    .flatMap((b) => `${b.resumen} ${b.afectados}`.split(/\s+/))
    .find((p) => /^\p{L}{4,}$/u.test(p) && p !== p.normalize('NFD').replace(/\p{M}/gu, ''))
  if (conAcento) {
    const [conTilde, sinTilde] = await Promise.all(
      [conAcento, conAcento.normalize('NFD').replace(/\p{M}/gu, '')].map((text) => buscar({ text })),
    )
    assert(conTilde.structuredContent.incidents.length > 0)
    assert.deepEqual(conTilde, sinTilde)
  }
  for (const argumentos of [
    { dateFrom: '2026-02-30' },
    { dateFrom: '2026-05-01', dateTo: '2026-04-01' },
    { entity: '\u0301' },
    { limit: 21 },
    { severity: 'Alta' },
    { harm: 'nada' },
  ])
    assert((await buscar(argumentos)).isError, JSON.stringify(argumentos))
  // Las versiones anteriores del protocolo empiezan con initialize.
  for (const version of ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']) {
    assert.equal((await llamar('initialize', { protocolVersion: version })).protocolVersion, version)
    const lista = { jsonrpc: '2.0', id: 1, method: 'tools/list' }
    assert.equal((await mcp(lista, { 'MCP-Protocol-Version': version })).status, 200, version)
  }
  // Desde la 2026-07-28 cada petición lleva su versión en el cuerpo y en las cabeceras.
  const actual = (method, version = '2026-07-28', cabeceras = {}, params = {}) => {
    const _meta = {
      'io.modelcontextprotocol/protocolVersion': version,
      'io.modelcontextprotocol/clientCapabilities': {},
    }
    return mcp(
      { jsonrpc: '2.0', id: 1, method, params: { ...params, _meta } },
      { 'MCP-Protocol-Version': version, 'Mcp-Method': method, ...cabeceras },
    )
  }
  const { result: servidor } = await (await actual('server/discover')).json()
  assert.deepEqual(servidor.supportedVersions, ['2026-07-28'])
  const llamada = await actual(
    'tools/call',
    '2026-07-28',
    { 'Mcp-Name': 'search_incidents' },
    { name: 'search_incidents', arguments: { limit: 1 } },
  )
  const { result: nueva } = await llamada.json()
  assert.equal(nueva.resultType, 'complete')
  assert.equal(nueva.structuredContent.incidents.length, 1)
  for (const [respuesta, status, code] of [
    [await actual('server/discover', '2999-01-01'), 400, -32022],
    [await actual('tools/list', '2026-07-28', { 'Mcp-Method': 'ping' }), 400, -32020],
    [await actual('ping'), 404, -32601],
  ]) {
    assert.equal(respuesta.status, status)
    assert.equal((await respuesta.json()).error.code, code)
  }
  const ping = { jsonrpc: '2.0', id: 1, method: 'ping' }
  assert.equal((await (await mcp([ping, ping])).json()).length, 2, 'Lote de mensajes en /mcp')
  assert.equal((await mcp(Array(11).fill(ping))).status, 400, 'Lote demasiado grande en /mcp')
  assert.equal((await mcp({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202)
  const web = await mcp(ping, { Origin: 'https://example.org' })
  assert.equal(web.headers.get('access-control-allow-origin'), '*')
  assert.equal((await pedir('/mcp')).status, 405)
  console.log(paginas.length + ' páginas verificadas en ' + host)
}
