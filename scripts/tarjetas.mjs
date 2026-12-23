import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { encodePng8 } from './png8.mjs'
import { leerRegistro } from './registro.mjs'
import { esGenerica, fecha, gravedades, miniatura, original, slug, totalesMultas } from '../src/data/registro.ts'
import { claveSector, ruta } from '../src/data/filtros.ts'
import { danos, danosConGuia, leerDanos } from '../src/data/guias.ts'
import { iconoDano } from '../src/data/iconos-dano.ts'
import { guias } from '../src/data/guias-textos.ts'
import { sitio } from '../src/data/sitio.ts'

const sha1 = (partes) => {
  const h = createHash('sha1')
  for (const p of partes) h.update(p)
  return h.digest('hex').slice(0, 20)
}

async function enParalelo(elementos, limite, tarea) {
  let indice = 0
  const trabajadores = Array.from({ length: Math.min(limite, elementos.length) }, async () => {
    while (indice < elementos.length) await tarea(elementos[indice++])
  })
  await Promise.all(trabajadores)
}

export async function tarjetas({ dir }) {
  const { incidentes: todos, entidades: empresas, historial, sistemas, sanciones } = leerRegistro()
  // Las pruebas propias no cuentan como incidentes en las cifras.
  const reales = todos.filter((b) => b.tipo !== 'prueba')
  const carpetaCache = '.astro/cache-tarjetas'
  await mkdir(carpetaCache, { recursive: true })

  const marcaBuf = await readFile('public/marca.svg')
  const fuentesBuf = []
  for (const family of ['RegistroSerif', 'RegistroSans']) {
    const buf = await readFile('src/fonts/' + family + '.woff2')
    fuentesBuf.push(buf)
    if (!GlobalFonts.register(buf, family)) throw new Error('No se pudo cargar ' + family)
  }
  const firmaBase = sha1(['og-v5-png8:', marcaBuf, ...fuentesBuf])
  const marca = await loadImage(marcaBuf)
  const tinta = '#19191b'
  const gris = '#575759'
  const acento = '#3b3fc7'
  const concurrencia = Math.max(2, availableParallelism())

  // Cada PNG se lee una sola vez (hash para caché incremental + imagen decodificada solo si hace falta).
  const bytesLogo = new Map()
  const hashLogo = new Map()
  const imagenes = new Map()
  const cuadroInicial = async (id) => {
    const lienzo = createCanvas(96, 96)
    const pincel = lienzo.getContext('2d')
    pincel.fillStyle = '#e9e8e6'
    pincel.fillRect(0, 0, 96, 96)
    pincel.fillStyle = '#575759'
    pincel.font = '600 54px RegistroSans'
    pincel.textAlign = 'center'
    pincel.fillText((historial.get(id)[0].nombre.trim()[0] ?? '?').toUpperCase(), 48, 68)
    return lienzo.encode('png')
  }
  const leerLogo = (id) => {
    let promesa = bytesLogo.get(id)
    if (!promesa) {
      // Las entidades genéricas llevan el símbolo del daño de su último caso, como en la web. Las demás,
      // sin icono en public/logos, un cuadro neutro con la inicial del nombre.
      const [entidad, dano] = id.split(':')
      promesa = dano
        ? Promise.resolve(Buffer.from(iconoDano(dano, 96).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')))
        : readFile('public' + original(entidad)).catch(() => cuadroInicial(entidad))
      bytesLogo.set(id, promesa)
    }
    return promesa
  }
  const firmaLogo = async (id) => {
    let firma = hashLogo.get(id)
    if (!firma) {
      firma = sha1([await leerLogo(id)])
      hashLogo.set(id, firma)
    }
    return firma
  }
  const marcaDe = (id) => {
    let promesa = imagenes.get(id)
    if (!promesa) {
      promesa = leerLogo(id).then((buf) => loadImage(buf))
      imagenes.set(id, promesa)
    }
    return promesa
  }

  const directorios = new Map()
  function crearDirectorio(archivo) {
    const carpeta = new URL('.', archivo).href
    let promesa = directorios.get(carpeta)
    if (!promesa) {
      promesa = mkdir(new URL(carpeta), { recursive: true })
      directorios.set(carpeta, promesa)
    }
    return promesa
  }

  function crearPintor() {
    const canvas = createCanvas(1200, 630)
    const ctx = canvas.getContext('2d')

    function texto(value, x, y, font, color = tinta, max = 1060) {
      ctx.fillStyle = color
      ctx.font = font
      ctx.fillText(value, x, y, max)
    }

    function titular(value, y, max, size) {
      // Equilibra las dos líneas y reduce el cuerpo antes de cortar nombres largos.
      for (; size >= 36; size -= 2) {
        ctx.font = size + 'px RegistroSerif'
        const width = (s) => ctx.measureText(s).width
        if (width(value) <= max) return texto(value, 70, y, ctx.font)
        const words = value.split(' ')
        let best = max
        let lines
        for (let i = 1; i < words.length; i++) {
          const a = words.slice(0, i).join(' ')
          const b = words.slice(i).join(' ')
          const longitud = Math.max(width(a), width(b))
          if (longitud < best) {
            best = longitud
            lines = [a, b]
          }
        }
        if (lines) {
          texto(lines[0], 70, y - size * 0.53, ctx.font)
          texto(lines[1], 70, y + size * 0.53, ctx.font)
          return
        }
      }
      throw new Error('Titular demasiado largo para la tarjeta ' + value)
    }

    return async function guardar({ path, categoria, titulo, pie, detalle, empresa, icono }) {
      const file = new URL('og' + path.slice(0, -1) + '.png', dir)
      await crearDirectorio(file)
      const nombreEmpresa = empresa ? historial.get(empresa)[0].nombre : ''
      const clave = sha1([
        firmaBase,
        categoria,
        '\0',
        titulo,
        '\0',
        pie,
        '\0',
        detalle,
        '\0',
        nombreEmpresa,
        '\0',
        icono ? await firmaLogo(icono) : '',
      ])
      const enCache = join(carpetaCache, 'og-' + clave + '.png')
      try {
        await copyFile(enCache, file)
        return
      } catch {
        // No estaba en caché: se renderiza y se guarda para los siguientes builds.
      }
      ctx.fillStyle = '#fcfbf8'
      ctx.fillRect(0, 0, 1200, 630)
      ctx.drawImage(marca, 69, 46, 66, 70)
      texto(sitio.nombre, 149, 98, '50px RegistroSerif')
      ctx.textAlign = 'right'
      texto(categoria.toUpperCase(), 1130, 92, '24px RegistroSans', acento)
      ctx.textAlign = 'left'
      ctx.fillStyle = '#d6d3cd'
      for (const y of [146, 492]) ctx.fillRect(70, y, 1060, 2)
      if (empresa) {
        const logo = await marcaDe(icono)
        const scale = 96 / Math.max(logo.width, logo.height)
        const w = logo.width * scale
        const h = logo.height * scale
        ctx.drawImage(logo, 70, 211 + (96 - h) / 2, w, h)
        let size = 58
        while (size > 34) {
          ctx.font = size + 'px RegistroSerif'
          if (ctx.measureText(nombreEmpresa).width <= 936) break
          size -= 2
        }
        texto(nombreEmpresa, 194, 259 + size * 0.35, size + 'px RegistroSerif', tinta, 936)
        titular(titulo, 411, 1060, 57)
      } else titular(titulo, 348, 1060, 86)
      texto(pie, 70, 572, '29px RegistroSans', gris, 650)
      ctx.textAlign = 'right'
      texto(detalle, 1130, 572, '29px RegistroSans', tinta, 385)
      ctx.textAlign = 'left'
      const png8 = encodePng8(ctx.getImageData(0, 0, 1200, 630).data, 1200, 630)
      await Promise.all([writeFile(file, png8), writeFile(enCache, png8)])
    }
  }

  const contar = (casos) =>
    casos.length === 1 ? '1 incidente documentado' : casos.length + ' incidentes documentados'
  const entidades = (casos) => {
    const { size } = new Set(casos.map((b) => b.entidad))
    return size === 1 ? '1 entidad' : size + ' entidades'
  }
  const resumen = (path, titulo, total) => ({
    path,
    categoria: 'Registro público',
    titulo,
    pie: total,
    detalle: 'España',
  })

  const sectores = new Map(empresas.map((e) => [e.id, e.sector]))
  const iconoDe = (b) =>
    esGenerica(b.entidad) ? b.entidad + ':' + leerDanos(String(b.danos))[0] : b.entidad

  const tareas = [
    ...todos.map((b) => ({
      path: '/incidente/' + slug(b) + '/',
      categoria: b.tipo === 'prueba' ? 'Prueba propia' : 'Ficha de incidente',
      titulo: b.titulo,
      pie: 'Publicado el ' + fecha(b.fecha),
      detalle: 'Gravedad ' + b.gravedad.toLowerCase(),
      empresa: b.entidad,
      icono: iconoDe(b),
    })),
    ...empresas.map((e) => {
      const casos = historial.get(e.id)
      return {
        path: '/entidad/' + e.id + '/',
        categoria: 'Historial de entidad',
        titulo: contar(casos),
        pie: 'Último caso del ' + fecha(casos[0].fecha),
        detalle: e.sector,
        empresa: e.id,
        icono: iconoDe(casos[0]),
      }
    }),
    resumen('/entidades/', 'Entidades con incidentes de IA', empresas.length + ' entidades'),
    resumen('/incidentes/', 'Todos los incidentes de IA', contar(reales)),
    ...[...Map.groupBy(reales, (b) => b.fecha.slice(0, 4))].flatMap(([anio, casos]) => [
      resumen(ruta('incidentes', { anio }), 'Incidentes de IA de ' + anio, contar(casos)),
      resumen(ruta('entidades', { anio }), 'Entidades con incidentes de ' + anio, entidades(casos)),
    ]),
    ...gravedades.flatMap((gravedad) => {
      const casos = reales.filter((b) => b.gravedad === gravedad)
      const nivel = 'de gravedad ' + gravedad.toLowerCase()
      return [
        resumen(ruta('incidentes', { gravedad }), 'Incidentes ' + nivel, contar(casos)),
        resumen(ruta('entidades', { gravedad }), 'Entidades con incidentes ' + nivel, entidades(casos)),
      ]
    }),
    ...danos.flatMap((dano) => {
      const casos = reales.filter((b) => String(b.danos).split(',').includes(dano))
      const nombre = danosConGuia[dano].nombre.toLowerCase()
      return [
        resumen(ruta('incidentes', { dano }), 'Incidentes de IA: ' + nombre, contar(casos)),
        resumen(ruta('entidades', { dano }), 'Entidades con incidentes de IA: ' + nombre, entidades(casos)),
      ]
    }),
    ...[...Map.groupBy(reales, (b) => sectores.get(b.entidad))].flatMap(([nombre, casos]) => {
      const sector = claveSector(nombre)
      return [
        resumen(ruta('incidentes', { sector }), 'Incidentes del sector ' + nombre, contar(casos)),
        resumen(
          ruta('entidades', { sector }),
          'Entidades con incidentes del sector ' + nombre,
          entidades(casos),
        ),
      ]
    }),
    resumen('/estadisticas/', 'Estadísticas de incidentes de IA en España', 'Cifras del registro'),
    resumen('/avisar/', 'Comunicar un incidente de IA', 'Formulario cifrado'),
    resumen('/criterios/', 'Cómo verificamos los incidentes de IA', 'Criterios y privacidad'),
    resumen('/manifiesto/', 'Por qué existe este registro de incidentes de IA', 'Manifiesto'),
    resumen('/pruebas/', 'Pruebas propias a sistemas de IA públicos', 'Método abierto'),
    resumen('/calendario/', 'Calendario del Reglamento europeo de IA', 'Qué obliga ya y desde cuándo'),
    resumen('/denunciar/', 'Presentar una denuncia', 'Reglamento europeo de IA'),
    resumen('/guias/', 'Guías para personas afectadas por un incidente de IA', 'Guías paso a paso'),
    ...danos.map((dano) => resumen(danosConGuia[dano].ruta, guias[dano].titulo, 'Guía paso a paso')),
    resumen('/mis-entidades/', 'Qué incidentes afectan a los servicios que usas', 'La lista no sale de tu navegador'),
    resumen('/sistemas/', 'Sistemas de IA con incidentes', sistemas.length + ' sistemas identificados'),
    resumen(
      '/sanciones/',
      'Multas y resoluciones por incidentes de IA',
      totalesMultas(sanciones.filter((s) => s.tipo === 'multa')).n + ' multas',
    ),
  ]

  // Genera las tarjetas OG con un pool acotado de lienzos en paralelo (o copia desde caché incremental).
  let indiceTarjeta = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrencia, tareas.length) }, async () => {
      const guardar = crearPintor()
      while (indiceTarjeta < tareas.length) await guardar(tareas[indiceTarjeta++])
    }),
  )

  // Los logos se muestran a 24–40 px. 64 px cubre >2x retina en listas/fichas y ahorra ~26 % en AVIF.
  await enParalelo(
    empresas.filter(({ id }) => existsSync('public' + original(id))),
    concurrencia,
    async ({ id }) => {
    const destino = (path) => new URL(path.slice(1), dir)
    const archivoAvif = destino(miniatura(id))
    const clave = sha1(['avif-64-q45-s4:', await firmaLogo(id)])
    const enCache = join(carpetaCache, 'logo-' + clave + '.avif')
    try {
      await copyFile(enCache, archivoAvif)
    } catch {
      const logo = await marcaDe(id)
      const mayor = Math.max(logo.width, logo.height)
      const lado = Math.min(64, mayor)
      const w = (logo.width * lado) / mayor
      const h = (logo.height * lado) / mayor
      const icono = createCanvas(lado, lado)
      const pincel = icono.getContext('2d')
      pincel.imageSmoothingQuality = 'high'
      pincel.drawImage(logo, (lado - w) / 2, (lado - h) / 2, w, h)
      const avif = await icono.encode('avif', { quality: 45, speed: 4, threads: 1 })
      await Promise.all([writeFile(archivoAvif, avif), writeFile(enCache, avif)])
    }
    await rm(destino(original(id)))
    },
  )
}
