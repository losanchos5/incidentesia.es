<p align="center">
  <a href="https://incidentesia.es">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/cabecera-oscura.png">
      <img src="docs/cabecera.png" alt="incidentesIA.es. Registro público de incidentes de IA en España" width="720">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://incidentesia.es"><img alt="Número de incidentes registrados" width="101" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fincidentesia.es%2Fdatos%2Fincidentes.json&query=%24.incidentes.length&label=incidentes&color=c9201f&labelColor=4a4a4f"></a>
  <a href="#datos-abiertos"><img alt="Datos abiertos en CSV y JSON" width="184" src="https://img.shields.io/badge/datos_abiertos-CSV_%C2%B7_JSON-f5ae00?labelColor=4a4a4f"></a>
  <a href="#mcp"><img alt="Servidor MCP" width="101" src="https://img.shields.io/badge/servidor-MCP-3b3fc7?labelColor=4a4a4f"></a>
  <a href="DEVELOPMENT.md"><img alt="Hecho con Astro y TypeScript" width="207" src="https://img.shields.io/badge/hecho_con-Astro_%2B_TypeScript-3b3fc7?labelColor=4a4a4f"></a>
  <a href="LICENSE"><img alt="Licencia MIT" width="93" src="https://img.shields.io/badge/licencia-MIT-38764a?labelColor=4a4a4f"></a>
</p>

<p align="center">
  <b><a href="https://incidentesia.es">Ver el registro</a></b> ·
  <a href="https://incidentesia.es/guias/">Guías</a> ·
  <a href="https://incidentesia.es/calendario/">Calendario</a> ·
  <a href="https://incidentesia.es/criterios/">Criterios</a> ·
  <a href="https://incidentesia.es/avisar/">Comunicar un incidente</a>
</p>

---

Cada ficha recoge la entidad, el sistema implicado, la fecha, el daño, la gravedad y las fuentes públicas del caso. **Nunca nombra a personas.**

## Qué incluye

- **[Registro](https://incidentesia.es):** incidentes, entidades y sistemas, con buscador y filtros por año, sector, daño y gravedad.
- **[Ocho guías](https://incidentesia.es/guias/):** qué hacer ante deepfakes, estafas, discriminación, decisiones automatizadas, vigilancia, datos expuestos, daños a la salud o información inventada.
- **[Calendario](https://incidentesia.es/calendario/):** qué obliga ya el Reglamento (UE) 2024/1689 y desde cuándo.
- **[Pruebas propias](https://incidentesia.es/pruebas/):** el registro pone a prueba sistemas públicos con un método abierto.
- **[Avisos cifrados](https://incidentesia.es/avisar/):** el navegador cifra el texto antes de enviarlo, sin pedir nombre ni correo.

## Datos abiertos

El registro completo se descarga en [CSV](https://incidentesia.es/datos/incidentes.csv) y en [JSON](https://incidentesia.es/datos/incidentes.json).

## MCP

Un asistente puede consultar el registro con la herramienta `search_incidents`, sin cuenta ni clave. Añade `https://incidentesia.es/mcp` como servidor HTTP. En Claude Code:

```bash
claude mcp add --transport http incidentes-ia https://incidentesia.es/mcp
```

## Puesta en marcha

Con Bun 1.5.0 y Node 26:

```bash
bun install
bun run datos   # valida datos/casos/ y los carga en la base de datos local
bun run dev
```

Los pasos completos están en [DEVELOPMENT.md](DEVELOPMENT.md).

## Colaborar

Hay tres vías, todas con las mismas reglas: fuente pública y [criterios de inclusión](docs/ESPEC.md).

1. **[Incidencia de GitHub](https://github.com/losanchos5/incidentesia.es/issues/new/choose)** con plantilla, para proponer un incidente o pedir una corrección.
2. **Propuesta de cambio** sobre el JSON de `datos/casos/`. Antes, valida el caso y sus enlaces con `node scripts/validar-casos.mjs --enlaces`.
3. **[Formulario cifrado](https://incidentesia.es/avisar/)**, sin cuenta ni nombre.

> [!IMPORTANT]
> Lo escrito en GitHub es público: no incluyas nombres ni datos de personas. Para información confidencial, consulta [SECURITY.md](.github/SECURITY.md).

## Crédito y licencia

Este proyecto parte del código de [brechas.es](https://github.com/midudev/brechas.es), de midudev, con licencia MIT. El código y los casos (`datos/casos/`) se distribuyen bajo la [licencia MIT](LICENSE), que conserva el aviso original.

Los nombres y logotipos de las entidades pertenecen a sus titulares y se usan para identificar las fichas. Los iconos que requieren atribución figuran en [public/logos/LICENSE.md](public/logos/LICENSE.md).
