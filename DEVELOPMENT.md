# Desarrollo de incidentesIA.es

La web está hecha con Astro y se ejecuta en un Worker de Cloudflare. Los casos viven como JSON en `datos/casos/` y se vuelcan en D1 con `bun run datos`. En git solo está el esquema (`migrations/0001_*.sql` y siguientes); la migración de casos se genera. No apliques las migraciones a mano: una de esquema puede vaciar los casos, y solo `bun run datos` los vuelve a cargar. El formulario cifra el texto en el navegador y lo entrega al Worker. El contrato editorial (criterios, gravedad, daños y calendario) está en [docs/ESPEC.md](docs/ESPEC.md).

## Puesta en marcha

Con Bun 1.5.0 y Node 26 (`cf` no funciona sobre Bun, y los scripts y Astro se ejecutan con Node):

```bash
bun install
bun run datos   # valida los casos, genera migrations/9999_registro_<hash>.sql y la aplica a la base local
bun run dev
```

Antes de publicar, ejecuta `bun run check` y `bun run verificar`. Formatea con `bun fmt` y revisa con `bun lint` (configuración en `bunfig.toml`). Bun no formatea ni analiza los archivos `.astro`: sus tipos se comprueban con `bun run check`.

Los tests de `e2e/` usan `bun test` y happy-dom. Compila antes con `bun run build` y lánzalos con `bun run e2e`. `bun run build` y `bun run verificar` leen el esquema y los JSON directamente: no hace falta `bun run datos` antes.

## Añadir un caso

1. Contrasta el caso con fuentes públicas y escribe su ficha en un archivo de `datos/casos/`, con los campos de [docs/ESPEC.md](docs/ESPEC.md). No incluyas nombres de personas, ni copies mensajes recibidos ni identificadores de quien lo cuenta.
2. Si la entidad es nueva, añade su icono en `public/logos/<id>.png`, a ser posible de 128 × 128 px. Si el icono exige atribución, añádela a [public/logos/LICENSE.md](public/logos/LICENSE.md).
3. Si solo hay un documento de la entidad aportado por una persona, titula la fuente `Documento aportado por una persona afectada` y deja el enlace vacío.
4. Valida el caso y sus enlaces: `node scripts/validar-casos.mjs --enlaces`.
5. Aplica los casos a la base local con `bun run datos`: valida, genera `migrations/9999_registro_<hash>.sql` (no se versiona) y reemplaza el registro entero. Con el mismo contenido no vuelve a aplicar nada. `bun run casos` solo valida.
6. Comprueba el resultado con `bun run verificar`. Para publicar los datos, `bun run datos --remoto`.

Una prueba propia es un caso con `tipo` `prueba`: lleva la etiqueta «Prueba propia» y no cuenta como incidente en las cifras.

## Actualizar un caso

1. Edita la ficha en `datos/casos/` y pon `revision` al día.
2. Si la novedad o la corrección altera lo que dice la ficha, añade la nota a `cambios` con el mismo día que `revision`: `"cambios": [["2027-01-20", "La Audiencia Nacional anuló la multa el 15 de enero."]]`. Con otro día, el canal RSS no avisa. Criterios en [docs/ESPEC.md](docs/ESPEC.md).
3. Valida, comprueba y publica con los mismos pasos que un caso nuevo. Las fichas se generan al compilar: hacen falta los datos (`bun run datos --remoto`) y un despliegue.

## Proponer un caso sin credenciales

No hace falta cuenta de Cloudflare ni claves. Con `bun install`, `bun run datos` y `bun run dev` se compila la web entera con los casos de `datos/casos/`. Para proponer uno, añade su ficha al JSON, ejecuta `node scripts/validar-casos.mjs --enlaces` y abre una propuesta de cambio con la fuente pública. Quien prefiera no tocar el código puede abrir una incidencia con la plantilla «Proponer un incidente». Los cambios de cada ficha quedan en el historial de Git.

Compilar o probar una propuesta ajena ejecuta su código: léela entera antes de hacerlo.

## Despliegue

Con una cuenta de Cloudflare, guarda en `config.local.json` los identificadores de la cuenta, de la base de datos D1, del espacio KV, de la zona y de la regla de reenvío. Ese archivo no se versiona. Crea D1 y KV con `--jurisdiction eu`, que no se puede cambiar después. Genera tu propio par de claves antes de recibir mensajes.

El formulario necesita un widget de Turnstile para tu dominio. La clave pública va en `src/aviso.ts`. La secreta se guarda fuera del repositorio, en un JSON con la forma `{"TURNSTILE":"..."}`, y solo hace falta en el primer despliegue o al cambiarla.

Si cambia el esquema, publica antes los datos con `bun run datos --remoto`: el Worker nuevo lee columnas que la base vieja no tiene.

```bash
bun run deploy --dry-run --no-provision   # compila y revisa, sin publicar
bun run deploy --no-provision --secrets-file <ruta del JSON>   # primer despliegue
bun run deploy --no-provision   # los siguientes
```

Sin `--no-provision`, `cf` crea por su cuenta los recursos que falten. En Windows no uses `bunx cf`: no arranca con el Node del proyecto.

Comprueba las páginas con `bun run verificar https://incidentesia.es`.

## Servidor MCP

`/mcp` permite consultar el registro desde un asistente con la herramienta `search_incidents`. Cada IP puede hacer 30 búsquedas por minuto, con un límite independiente del formulario.

## Fuentes

Las fuentes WOFF2 de `src/fonts` son subconjuntos de Inter y Source Serif 4 con [licencia OFL](src/fonts/OFL.txt). Solo contienen los caracteres del español y `–—‘’“”…€`: no uses otros en los textos. `bun run verificar` avisa si el registro usa alguno que falte.

## Marca y tarjetas

La marca es un ojo de líneas paralelas con un trazo del iris fuera de su órbita. Los párpados y la pupila van en rojo (`#c9201f`) y el iris en amarillo (`#f5ae00`). Está dibujada en `src/data/iconos.ts` (`trazosMarca`) y se repite en `public/marca.svg`, `icon-192.png`, `icon-512.png` y `registro.png`. `icon.svg` y `favicon.ico` llevan una versión simplificada, que se lee a 16 px. Si la cambias, cambia todo a la vez y sube el `?v=` de los iconos en `Layout.astro` y `site.webmanifest`.

Al pasar el ratón por ella o por su enlace, el ojo parpadea. La animación está en `src/styles/global.css` (`cerrar` y `tapar`) y repite los trazos de los párpados, ya cerrados: si cambias los de `trazosMarca`, cámbialos también ahí. En Safari el ojo no se mueve, porque no admite `d` en CSS.

El nombre se escribe «incidentesIA.es» y sale de `src/data/sitio.ts`; la URL y el correo van en minúsculas. `scripts/tarjetas.mjs` genera las imágenes sociales de cada página.

## Crédito

Parte del código de [brechas.es](https://github.com/midudev/brechas.es), de midudev (MIT).
