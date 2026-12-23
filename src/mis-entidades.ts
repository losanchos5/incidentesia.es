// «Mis entidades»: cruza las que has marcado con el registro. La lista no sale del navegador.
// No pongas aquí los logos: pedirlos al servidor revelaría qué entidades ha marcado cada persona.
import type { RegistroCliente } from 'virtual:registro-estatico'
import { danos, danosConGuia } from './data/guias'
import { guardarMias, leerMias } from './data/mias'
import { parecidos } from './data/parecidos'
import { esGenerica, fecha, gravedades, ofreceCarta } from './data/registro'

interface Caso {
  fecha: string
  gravedad: number
  resumen: string
  letras: string
  prueba: boolean
}
interface Entidad {
  id: string
  nombre: string
  texto: string
  casos: Caso[]
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const campo = $<HTMLInputElement>('entidad')
const resultados = $('resultados')
const estado = $('estado')
const maximo = 8
const limpiar = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()

let entidades = new Map<string, Entidad>()

type Hijo = Node | string
function crear<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  propiedades: Partial<HTMLElementTagNameMap[K]> = {},
  ...hijos: Hijo[]
) {
  const elemento = Object.assign(document.createElement(etiqueta), propiedades)
  elemento.append(...hijos)
  return elemento
}
const enlace = (href: string, ...hijos: Hijo[]) => crear('a', { href }, ...hijos)
const unir = new Intl.ListFormat('es', { type: 'conjunction' })

/** Nombres enlazados a su historial, separados con comas y una «y» final. */
const nombrar = (lista: Entidad[]) =>
  unir
    .formatToParts(lista.map((e) => e.id))
    .map(({ type, value }) =>
      type === 'element' ? enlace(`/entidad/${value}/`, entidades.get(value)!.nombre) : value,
    )

const mias = () => leerMias().flatMap((id) => entidades.get(id) ?? [])

function pintar() {
  const lista = mias().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  $('sugeridas').hidden = lista.length > 0
  $('lista').hidden = !lista.length
  $('marcadas').replaceChildren(
    ...lista.map(({ id, nombre }) => {
      const quitar = crear('button', { type: 'button' }, nombre)
      quitar.dataset.quitar = id
      quitar.ariaLabel = 'Quitar ' + nombre
      return crear('li', {}, quitar)
    }),
  )
  const filas = danos.flatMap((dano) => {
    const { letra, nombre, ruta } = danosConGuia[dano]
    const con = lista.filter((e) => e.casos.some((c) => c.letras.includes(letra)))
    if (!con.length) return []
    return crear(
      'li',
      { className: 'dato' },
      crear(
        'div',
        { className: 'caso' },
        crear('h3', {}, nombre),
        crear('p', { className: 'matiz' }, 'En ', ...nombrar(con)),
      ),
      crear('p', { className: 'valor' }, enlace(ruta, 'Qué hacer')),
    )
  })
  if (!filas.length)
    filas.push(
      crear(
        'li',
        { className: 'dato' },
        crear(
          'p',
          { className: 'caso' },
          'No consta ningún daño en los casos de estas entidades.',
        ),
      ),
    )
  $('circulando').replaceChildren(...filas)
  $('casos').replaceChildren(
    ...lista
      .flatMap((entidad) => entidad.casos.map((caso) => ({ entidad, caso })))
      .sort((a, b) => b.caso.fecha.localeCompare(a.caso.fecha))
      .map(({ entidad: { id, nombre }, caso }) =>
        crear(
          'li',
          { className: 'dato' },
          crear(
            'div',
            { className: 'caso' },
            crear('h3', {}, enlace(`/incidente/${id}-${caso.fecha}/`, nombre)),
            crear('p', {}, caso.resumen),
            crear('p', { className: 'pie' }, (caso.prueba ? 'Prueba propia del ' : 'Publicado el ') + fecha(caso.fecha, true)),
          ),
          crear(
            'p',
            { className: 'valor' },
            crear(
              'span',
              { className: 'risk level' + caso.gravedad },
              'Gravedad ' + gravedades[caso.gravedad].toLowerCase(),
            ),
          ),
        ),
      ),
  )
  $('preguntas').replaceChildren(
    ...lista
      .filter(({ id }) => ofreceCarta(id))
      .map(({ id, nombre }) => crear('li', {}, enlace(`/entidad/${id}/#preguntar`, nombre))),
  )
  $('preguntas').closest('section')!.hidden = !$('preguntas').childElementCount
}

/** Primero las que empiezan por lo escrito y después las que lo contienen. */
function encontrar(texto: string) {
  const buscado = limpiar(texto)
  if (!buscado) return []
  const guardadas = new Set(leerMias())
  const libres = [...entidades.values()].filter((e) => !guardadas.has(e.id))
  const empieza = (e: Entidad) =>
    e.texto.startsWith(buscado) ? 0 : e.texto.includes(' ' + buscado) ? 1 : 2
  return libres
    .filter((e) => e.texto.includes(buscado) || e.id.includes(buscado))
    .sort((a, b) => empieza(a) - empieza(b) || a.nombre.localeCompare(b.nombre, 'es'))
}

function buscar() {
  const texto = campo.value.trim()
  const encontradas = encontrar(texto)
  let aviso = ''
  let lista = encontradas.slice(0, maximo)
  if (texto && !encontradas.length) {
    const ya = mias().find((e) => e.texto.includes(limpiar(texto)))
    if (ya) aviso = `${ya.nombre} ya está en tu lista.`
    else {
      lista = parecidos(texto, [...entidades.values()])
      aviso = lista.length
        ? `No tenemos ningún caso de «${texto}». Entidades parecidas:`
        : `No tenemos ningún caso de «${texto}». Puede que no conste o que nos falte.`
    }
  } else if (encontradas.length > maximo)
    aviso = `Mostramos ${maximo} de ${encontradas.length}. Escribe más para acotar.`
  resultados.replaceChildren(
    ...lista.map(({ id, nombre }) => {
      const boton = crear('button', { type: 'button' }, nombre)
      boton.dataset.anadir = id
      boton.ariaLabel = 'Añadir ' + nombre
      return crear('li', {}, boton)
    }),
  )
  estado.textContent = aviso
}

const sinGuardar = 'Tu navegador no permite guardar la lista. Revisa si estás en modo privado.'

function anadir(id: string) {
  const ids = leerMias()
  const guardado = ids.includes(id) || guardarMias([...ids, id])
  campo.value = ''
  resultados.replaceChildren()
  pintar()
  estado.textContent = guardado ? `${entidades.get(id)!.nombre} está en tu lista.` : sinGuardar
  campo.focus()
}

function quitar(id: string) {
  guardarMias(leerMias().filter((i) => i !== id))
  pintar()
  estado.textContent = `Hemos quitado ${entidades.get(id)!.nombre}.`
  // El botón pulsado ya no existe: el foco pasa al título de la lista o al buscador.
  if ($('lista').hidden) campo.focus()
  else $('tuyas').focus()
}

$('mias').addEventListener('click', (evento) => {
  const boton = (evento.target as Element).closest('button')
  if (boton?.dataset.anadir) anadir(boton.dataset.anadir)
  else if (boton?.dataset.quitar) quitar(boton.dataset.quitar)
})
$('anadir').addEventListener('submit', (evento) => {
  evento.preventDefault()
  const [primera] = encontrar(campo.value)
  if (primera) anadir(primera.id)
})
campo.addEventListener('input', buscar)
$('vaciar').addEventListener('click', () => {
  if (!confirm('¿Borrar la lista de este navegador?')) return
  guardarMias([])
  pintar()
  estado.textContent = 'Hemos borrado la lista.'
  campo.focus()
})

async function cargar() {
  const res = await fetch(`/datos/registro.json?v=${import.meta.env.INCIDENTES_BUILD}`)
  if (!res.ok) throw new Error('Registro no disponible')
  const { e, b }: RegistroCliente = await res.json()
  // Las genéricas agrupan casos sin entidad identificada: no se pueden marcar como propias.
  const lista = e.map(([id, nombre]): Entidad => ({ id, nombre, texto: limpiar(nombre), casos: [] }))
  for (const [i, dia, gravedad, resumen, , , letras, marcas] of b)
    lista[i].casos.push({ fecha: dia, gravedad, resumen, letras, prueba: !!(marcas & 1) })
  entidades = new Map(lista.filter((entidad) => !esGenerica(entidad.id)).map((entidad) => [entidad.id, entidad]))
  pintar()
  if (campo.value) buscar()
  addEventListener('storage', pintar)
  addEventListener('pageshow', pintar)
}

$('mias').hidden = false
cargar().catch(() => {
  estado.textContent = 'No hemos podido cargar el registro. Recarga la página para intentarlo otra vez.'
})
