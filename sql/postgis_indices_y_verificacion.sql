-- Base de datos espacial para el WebGIS de Villa María del Triunfo
-- Ejecutar conectado a la base de datos webgis_vmt.
CREATE EXTENSION IF NOT EXISTS postgis;

-- Índices espaciales: ejecutar después de importar las seis capas con ogr2ogr.
-- Los nombres de tabla corresponden a scripts/importar_geojson.bat.
CREATE INDEX IF NOT EXISTS idx_colegios_geom ON public.colegios USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_comisarias_geom ON public.comisarias USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_espacios_publicos_geom ON public.espacios_publicos USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_hospitales_geom ON public.hospitales USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_mercados_geom ON public.mercados USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_parques_geom ON public.parques USING GIST (geom);

-- Comprobación rápida de cantidad y tipo de geometría.
SELECT 'colegios' AS capa, COUNT(*) AS registros, ST_GeometryType(ST_Collect(geom)) AS geometria FROM public.colegios
UNION ALL SELECT 'comisarias', COUNT(*), ST_GeometryType(ST_Collect(geom)) FROM public.comisarias
UNION ALL SELECT 'espacios_publicos', COUNT(*), ST_GeometryType(ST_Collect(geom)) FROM public.espacios_publicos
UNION ALL SELECT 'hospitales', COUNT(*), ST_GeometryType(ST_Collect(geom)) FROM public.hospitales
UNION ALL SELECT 'mercados', COUNT(*), ST_GeometryType(ST_Collect(geom)) FROM public.mercados
UNION ALL SELECT 'parques', COUNT(*), ST_GeometryType(ST_Collect(geom)) FROM public.parques;

-- Ejemplo: obtener extensión espacial de los datos importados.
SELECT ST_Extent(geom) FROM (
  SELECT geom FROM public.colegios
  UNION ALL SELECT geom FROM public.comisarias
  UNION ALL SELECT geom FROM public.espacios_publicos
  UNION ALL SELECT geom FROM public.hospitales
  UNION ALL SELECT geom FROM public.mercados
  UNION ALL SELECT ST_Transform(geom,4326) FROM public.parques
) AS todas_las_capas;
