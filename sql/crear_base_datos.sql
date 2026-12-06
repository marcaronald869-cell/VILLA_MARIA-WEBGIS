-- Ejecutar conectado a la base postgres (no dentro de webgis_vmt).
CREATE DATABASE webgis_vmt;
-- Luego conectarse a webgis_vmt y ejecutar:
CREATE EXTENSION IF NOT EXISTS postgis;
