@echo off
setlocal
REM EDITA esta cadena con tu usuario, contrasena, host y puerto de PostgreSQL.
set "PGCONN=PG:host=localhost port=5432 dbname=webgis_vmt user=postgres password=CAMBIAR"

REM Requiere GDAL/ogr2ogr instalado y disponible en PATH.
REM Se conserva el CRS geográfico WGS 84 y la geometría original de cada capa.
ogr2ogr -f PostgreSQL "%PGCONN%" "%~dp0..\data\colegios.geojson" -nln public.colegios -lco GEOMETRY_NAME=geom -lco FID=gid -t_srs EPSG:4326 -overwrite
if errorlevel 1 goto error
ogr2ogr -f PostgreSQL "%PGCONN%" "%~dp0..\data\comisarias.geojson" -nln public.comisarias -lco GEOMETRY_NAME=geom -lco FID=gid -t_srs EPSG:4326 -overwrite
if errorlevel 1 goto error
ogr2ogr -f PostgreSQL "%PGCONN%" "%~dp0..\data\espacios_publicos.geojson" -nln public.espacios_publicos -lco GEOMETRY_NAME=geom -lco FID=gid -t_srs EPSG:4326 -overwrite
if errorlevel 1 goto error
ogr2ogr -f PostgreSQL "%PGCONN%" "%~dp0..\data\hospitales.geojson" -nln public.hospitales -lco GEOMETRY_NAME=geom -lco FID=gid -t_srs EPSG:4326 -overwrite
if errorlevel 1 goto error
ogr2ogr -f PostgreSQL "%PGCONN%" "%~dp0..\data\mercados.geojson" -nln public.mercados -lco GEOMETRY_NAME=geom -lco FID=gid -t_srs EPSG:4326 -overwrite
if errorlevel 1 goto error
ogr2ogr -f PostgreSQL "%PGCONN%" "%~dp0..\data\parques.geojson" -nln public.parques -lco GEOMETRY_NAME=geom -lco FID=gid -t_srs EPSG:4326 -overwrite
if errorlevel 1 goto error

echo.
echo Importacion terminada. Ahora ejecuta sql\postgis_indices_y_verificacion.sql en webgis_vmt.
pause
exit /b 0

:error
echo.
echo ERROR durante la importacion. Revisa la conexion, GDAL y el mensaje anterior.
pause
exit /b 1
