import { expect, test } from 'bun:test'
import { enlaceAesia, escrito, limites, maxMailto, tipos, type Tipo } from '../src/data/denuncias'

// El escrito va a una autoridad: un dato que la persona no ha dado no puede salir como hecho.
test('los campos vacíos salen entre corchetes', () => {
  const texto = escrito({})
  for (const hueco of ['entidad', 'dirección web', 'día', 'hora', 'qué ocurrió', 'nombre y apellidos'])
    expect(texto).toContain(`[${hueco}]`)
})

test('el escrito recoge lo que la persona ha puesto y cambia de destinatario', () => {
  const campos = { tipo: 'deepfake' as const, entidad: 'Medio X', web: 'https://x.example/a', dia: '2026-12-05', hora: '09:30', hechos: 'Un vídeo sin etiqueta.' }
  const aesia = escrito(campos)
  expect(aesia).toContain('Entidad: Medio X')
  expect(aesia).toContain('Día y hora: 05/12/2026, 09:30')
  expect(aesia).toContain('artículo 50.4')
  expect(aesia).toContain('AESIA')
  expect(escrito({ ...campos, oficina: true })).toContain('Oficina de IA')
  expect(escrito({ ...campos, oficina: true })).not.toContain('AESIA')
})

// Sin tipo elegido (también sin JavaScript) no se atribuye al caso un artículo que nadie ha escogido.
test('sin tipo de caso el escrito usa la cita de «Otro caso»', () => {
  for (const campos of [{}, { tipo: '' as never }]) {
    expect(escrito(campos)).toContain(tipos.otro.cita)
    expect(escrito(campos)).not.toMatch(/artículo 50|artículo 5 /)
    expect(enlaceAesia(campos)).toContain(encodeURIComponent(tipos.otro.tema))
  }
})

// Algunos programas de correo cortan los mailto de más de 2.000 caracteres y el escrito saldría incompleto.
test('con los campos al máximo, el enlace al correo cabe en 2.000 caracteres', () => {
  for (const tipo of Object.keys(tipos) as Tipo[]) {
    const enlace = enlaceAesia({
      tipo,
      entidad: 'a'.repeat(limites.entidad),
      web: 'a'.repeat(limites.web),
      dia: '2026-12-05',
      hora: '09:30',
      hechos: 'a'.repeat(limites.hechos),
    })
    expect(enlace.length).toBeLessThanOrEqual(maxMailto)
  }
})
