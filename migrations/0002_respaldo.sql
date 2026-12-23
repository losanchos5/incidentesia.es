-- Qué sostiene cada caso: el respaldo más fuerte que tenga.
-- Una columna obligatoria sin valor por defecto solo se puede añadir a una tabla vacía. Los casos los vuelve a
-- cargar entera la migración 9999_registro_*, que se aplica después.
DELETE FROM fuentes;
DELETE FROM sanciones;
DELETE FROM incidentes;
ALTER TABLE incidentes ADD COLUMN respaldo TEXT NOT NULL
  CHECK (respaldo IN ('sentencia', 'resolucion', 'auditoria', 'policial', 'reconocido', 'periodistica', 'abierta'));
