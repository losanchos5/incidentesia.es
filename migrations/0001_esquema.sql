-- Esquema del registro. Los datos se generan con `bun run casos` a partir de datos/casos/*.json.
CREATE TABLE entidades (
  id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9]*'),
  nombre TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL,
  ibex35 TEXT CHECK (ibex35 <> ''),
  gran_empresa INTEGER NOT NULL DEFAULT 0 CHECK (gran_empresa IN (0, 1)),
  publica TEXT CHECK (publica IN ('empresa', 'organismo')),
  participacion_publica TEXT CHECK (participacion_publica <> ''),
  -- Correo de protección de datos que publica la entidad.
  privacidad TEXT CHECK (privacidad <> '')
) STRICT;

CREATE TABLE sistemas (
  id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9]*'),
  nombre TEXT NOT NULL,
  proveedor TEXT CHECK (proveedor <> ''),
  descripcion TEXT NOT NULL
) STRICT;

CREATE TABLE incidentes (
  entidad TEXT NOT NULL REFERENCES entidades (id),
  -- Día en que se hizo público: primera publicación o resolución citada.
  fecha TEXT NOT NULL CHECK (fecha IS date(fecha)),
  -- Una prueba es del propio registro y no cuenta como incidente en las cifras.
  tipo TEXT NOT NULL DEFAULT 'incidente' CHECK (tipo IN ('incidente', 'prueba')),
  gravedad TEXT NOT NULL CHECK (gravedad IN ('Muy alta', 'Alta', 'Media', 'Baja')),
  resumen TEXT NOT NULL CHECK (resumen <> '' AND length(resumen) <= 42),
  titulo TEXT NOT NULL CHECK (titulo <> '' AND length(titulo) <= 90),
  hechos TEXT NOT NULL CHECK (hechos <> ''),
  afectados TEXT NOT NULL CHECK (afectados <> ''),
  respuesta TEXT NOT NULL CHECK (respuesta <> ''),
  consejo TEXT NOT NULL CHECK (consejo <> ''),
  -- Día de la última revisión editorial de la ficha.
  revision TEXT NOT NULL CHECK (revision IS date(revision) AND revision >= fecha),
  revisar TEXT CHECK (revisar IS NULL OR (revisar IS date(revisar) AND revisar > revision)),
  -- Claves de daño separadas por comas: fisico, suplantacion, discriminacion, decision, vigilancia, estafa, invento.
  danos TEXT NOT NULL CHECK (danos <> ''),
  -- Primer día del incidente, solo si una fuente da el día exacto.
  ocurrido TEXT CHECK (ocurrido IS NULL OR (ocurrido IS date(ocurrido) AND ocurrido <= fecha)),
  sistema TEXT REFERENCES sistemas (id),
  -- Letra del artículo 3.49 del Reglamento (UE) 2024/1689 si encajaría como incidente grave.
  supuesto TEXT CHECK (supuesto IN ('a', 'b', 'c', 'd')),
  -- Lectura editorial según el Reglamento de IA.
  ambito TEXT NOT NULL CHECK (ambito IN ('prohibida', 'alto', 'transparencia', 'general', 'minimo')),
  -- 1 si puede no ser IA según el artículo 3.1.
  dudosa_ia INTEGER NOT NULL DEFAULT 0 CHECK (dudosa_ia IN (0, 1)),
  PRIMARY KEY (entidad, fecha)
) STRICT;
CREATE INDEX incidentes_por_fecha ON incidentes (fecha DESC, entidad);

CREATE TABLE sanciones (
  entidad TEXT NOT NULL,
  fecha TEXT NOT NULL,
  -- Autoridad o tribunal que resolvió.
  autoridad TEXT NOT NULL CHECK (autoridad <> ''),
  tipo TEXT NOT NULL CHECK (tipo IN ('multa', 'infraccion', 'apercibimiento', 'resolucion', 'cautelar')),
  -- Obligatorio en las multas: situación de la multa según las fuentes.
  estado TEXT CHECK (estado IN ('pagada', 'confirmada', 'anunciada', 'recurrida', 'suspendida', 'noconsta')),
  importe INTEGER CHECK (importe > 0),
  pagado INTEGER CHECK (pagado > 0),
  nota TEXT,
  expediente TEXT,
  url TEXT CHECK (url IS NULL OR url GLOB 'https://?*'),
  PRIMARY KEY (entidad, fecha),
  CHECK (tipo <> 'multa' OR estado IS NOT NULL),
  FOREIGN KEY (entidad, fecha) REFERENCES incidentes (entidad, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;

CREATE TABLE fuentes (
  entidad TEXT NOT NULL,
  fecha TEXT NOT NULL,
  orden INTEGER NOT NULL,
  titulo TEXT NOT NULL CHECK (titulo <> ''),
  -- Sin enlace solo para «Documento aportado por una persona afectada».
  url TEXT NOT NULL CHECK (url = '' OR url GLOB 'https://?*'),
  PRIMARY KEY (entidad, fecha, orden),
  FOREIGN KEY (entidad, fecha) REFERENCES incidentes (entidad, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;
