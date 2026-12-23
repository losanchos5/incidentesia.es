// Escrito de /denunciar/: todo ocurre en el navegador. No hay fetch, ni almacenamiento, ni datos en la URL.
import { enlaceAesia, escrito, maxMailto, type Campos, type Tipo } from './data/denuncias.ts'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const formulario = $<HTMLFormElement>('formulario')
const salida = $('texto-escrito')
const abrir = $<HTMLAnchorElement>('abrir-correo')
const viaOficina = $('via-oficina')
const estadoCopia = $('estado-copia')
const avisoLargo = $('aviso-largo')
const copiar = $<HTMLButtonElement>('copiar')
const valor = (id: string) => $<HTMLInputElement>(id).value

formulario.hidden = false
$('sin-js').hidden = true

function pintar() {
  const campos: Partial<Campos> = {
    tipo: valor('tipo') as Tipo,
    entidad: valor('entidad'),
    web: valor('web'),
    dia: valor('dia'),
    hora: valor('hora'),
    hechos: valor('hechos'),
    oficina: $<HTMLInputElement>('oficina').checked,
  }
  salida.textContent = escrito(campos)
  const enlace = enlaceAesia(campos)
  const largo = enlace.length > maxMailto
  abrir.href = enlace
  abrir.hidden = campos.oficina || largo
  viaOficina.hidden = !campos.oficina
  avisoLargo.textContent =
    largo && !campos.oficina
      ? 'El escrito es demasiado largo para abrirlo en el correo: algunos programas lo cortarían. Conviene acortarlo o copiar el texto y pegarlo en un correo nuevo.'
      : ''
}

formulario.addEventListener('input', pintar)
// Intro dentro de un campo no debe recargar la página con datos en la dirección.
formulario.addEventListener('submit', (e) => e.preventDefault())
pintar()

if (navigator.clipboard) {
  copiar.hidden = false
  let espera: ReturnType<typeof setTimeout>
  copiar.addEventListener('click', async () => {
    clearTimeout(espera)
    try {
      await navigator.clipboard.writeText(salida.textContent!)
      estadoCopia.textContent = 'Texto copiado.'
    } catch {
      estadoCopia.textContent = 'No se ha podido copiar. Hay que seleccionar el texto y copiarlo a mano.'
    }
    espera = setTimeout(() => (estadoCopia.textContent = ''), 4000)
  })
}
