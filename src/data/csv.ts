/**
 * Una celda CSV entre comillas. Los textos llevan comas y saltos de línea, y las comillas se duplican.
 * Una celda que empieza por `=`, `+`, `-`, `@`, tabulador o retorno de carro la tomaría una hoja de
 * cálculo por una fórmula: se le antepone `'`.
 */
export const celda = (valor: unknown) => {
  const texto = String(valor ?? '')
  return '"' + (/^[=+\-@\t\r]/.test(texto) ? "'" : '') + texto.replaceAll('"', '""') + '"'
}
