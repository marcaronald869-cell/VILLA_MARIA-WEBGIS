# WebGIS Villa María del Triunfo

Aplicación web de visualización geográfica construida con Leaflet, GeoServer, PostgreSQL y PostGIS.

## Contenido recibido y verificado

| Capa | Registros del archivo | Geometría |
|---|---:|---|
| Colegios | 299 | Point |
| Comisarías | 10 | Point |
| Espacios públicos | 51 | Point |
| Hospitales | 3 | Point |
| Mercados | 56 | Point |
| Parques | 164 | MultiPolygon |
| **Total** | **583** | |

Los seis GeoJSON declaran CRS84 (coordenadas longitud/latitud compatibles con WGS 84). El proceso de importación especifica EPSG:4326 como referencia de destino. No se han desplazado ni inventado coordenadas.

**Advertencia de calidad:** algunos atributos de dirección de colegios y mercados incluyen menciones a distritos vecinos o variantes de escritura. Los archivos no contienen una delimitación oficial del distrito que permita determinar automáticamente qué entidades están fuera. Por ello, se preservan los datos originales y se recomienda una revisión espacial/administrativa antes de usar el sistema con fines oficiales.

## Requisitos

- PostgreSQL con PostGIS.
- GDAL/OGR (comando `ogr2ogr`) para importar GeoJSON.
- GeoServer con acceso al almacén PostGIS.
- Navegador moderno.
- Conexión a internet para cargar Leaflet desde CDN y mapas base OSM/Esri.

## 1. Crear la base de datos

En pgAdmin o psql, crea una base de datos llamada `webgis`. Luego ejecuta:

```sql
CREATE EXTENSION postgis;
```

Después ejecuta `sql/01_preparar_bd.sql` conectado a `webgis`.

## 2. Importar GeoJSON

Edita `scripts/importar_geojson.bat` (Windows) y cambia `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` y `PGPASSWORD`. A continuación ejecuta el archivo `.bat`.

En Linux/macOS, define `PGPASSWORD` y ejecuta:

```bash
bash scripts/importar_geojson.sh
```

El script reemplaza las tablas del esquema `vmt` (`-overwrite`). Haz una copia de seguridad antes de volver a importarlas si ya modificaste datos manualmente.

Alternativa: ejecutar manualmente los comandos `ogr2ogr` del script. GDAL debe reconocer el driver PostgreSQL.

## 3. Validar PostGIS

Ejecuta `sql/02_validar_datos.sql`. Comprueba:
- Que los recuentos coincidan con los archivos.
- Que las geometrías no sean nulas ni vacías.
- Que el SRID sea 4326.
- Que los índices GiST se creen correctamente.

## 4. Publicar en GeoServer

Sigue `geoserver/INSTRUCCIONES_PUBLICACION.md`. Publica las seis tablas bajo el workspace `vmt`, conservando exactamente los nombres indicados.

## 5. Configurar el frontend

Abre `js/config.js`. Por defecto utiliza:

```js
geoserverUrl: "http://localhost:8080/geoserver",
workspace: "vmt"
```

Modifica la URL si GeoServer está en otro servidor o puerto.

## 6. Ejecutar la aplicación

No abras `index.html` directamente con `file://`. Desde la carpeta del proyecto ejecuta:

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`.

El frontend consulta las capas mediante WFS. Si hay error de red/CORS, revisa la URL, el workspace, los nombres de capa, permisos WFS y la configuración CORS de GeoServer.

## Funciones implementadas

- Mapa base OpenStreetMap e imagen satelital Esri.
- Seis capas con casillas de activación.
- Simbología SVG local para puntos y polígonos.
- Ventanas emergentes con atributos disponibles.
- Búsqueda de texto entre los atributos cargados.
- Conteo de entidades, ajuste de extensión y geolocalización.
- Recarga de las capas WFS.

## Archivos fuente

Los GeoJSON originales están en `data/`. Los QMD que fueron adjuntados se conservan allí. No se recibió un QMD de parques ni los cinco SVG originales mencionados; los iconos incluidos en `assets/icons/` son símbolos provisionales creados para que la aplicación funcione y pueden reemplazarse por los definitivos.

## Notas de seguridad y operación

- No publiques contraseñas de PostgreSQL ni credenciales de GeoServer.
- Para producción usa HTTPS, usuarios de base de datos con privilegios mínimos y un proxy inverso.
- Las capas se han preparado con los datos recibidos; no se certifica que representen la totalidad ni la ubicación oficial de todos los equipamientos del distrito.
- Los mapas base externos requieren conectividad y respetar sus condiciones de uso.
