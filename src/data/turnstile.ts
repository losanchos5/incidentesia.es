// Turnstile, la comprobación de Cloudflare que frena los envíos automáticos del formulario de avisos.
export const origenTurnstile = 'https://challenges.cloudflare.com'

// Las claves de prueba de Cloudflare siempre dan por buena la comprobación. La clave pública de prueba del
// navegador es inofensiva: solo cuenta el secreto del servidor. Este solo es el de prueba si quien llama pasa
// `local` (la compilación local, las pruebas o `astro dev`); la petición no lo decide.
export const esLocal = (hostname: string) => hostname === 'localhost' || hostname === '127.0.0.1'
export const claveDePrueba = '1x00000000000000000000AA'
const secretoDePrueba = '1x0000000000000000000000000000000AA'

/** Comprueba en Cloudflare el código que ha obtenido el navegador. No se envía la IP. */
export async function esPersona(codigo: string, hostname: string, secreto?: string) {
  const prueba = secreto === 'local'
  const secret = prueba ? secretoDePrueba : secreto
  if (!secret) throw Error('Falta el secreto de Turnstile')
  const res = await fetch(origenTurnstile + '/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret, response: codigo }),
    signal: AbortSignal.timeout(5000),
  })
  const { success, hostname: origen } = (await res.json()) as { success?: boolean; hostname?: string }
  // Un código obtenido en otra web, con una clave pública ajena, no vale aquí. Las claves de prueba responden con otro nombre.
  return success === true && (prueba || origen === hostname)
}
