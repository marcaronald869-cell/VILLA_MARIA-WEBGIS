// WebGIS Villa María del Triunfo - Leaflet
// Los GeoJSON se sirven desde /data y mantienen coordenadas WGS 84 (longitud, latitud).

const CONFIG = {
  center: [-12.1815, -76.9235], // centro aproximado para vista inicial; no sustituye un límite distrital oficial
  zoom: 13,
  maxZoom: 20,
  layers: [
    { id: "colegios", name: "Colegios", file: "data/colegios.geojson", icon: "img/colegios.svg", color: "#2563eb", kind: "point" },
    { id: "comisarias", name: "Comisarías", file: "data/comisarias.geojson", icon: "img/comisarias.svg", color: "#d97706", kind: "point" },
    { id: "espacios_publicos", name: "Espacios públicos", file: "data/espacios_publicos.geojson", icon: "img/espacios_publicos.svg", color: "#0d9488", kind: "point" },
    { id: "hospitales", name: "Hospitales", file: "data/hospitales.geojson", icon: "img/hospitales.svg", color: "#dc2626", kind: "point" },
    { id: "mercados", name: "Mercados", file: "data/mercados.geojson", icon: "img/mercados.svg", color: "#7c3aed", kind: "point" },
    { id: "parques", name: "Parques", file: "data/parques.geojson", icon: "img/parques.svg", color: "#16a34a", kind: "polygon" }
  ]
};

const map = L.map("map", { zoomControl: true, preferCanvas: true }).setView(CONFIG.center, CONFIG.zoom);
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: CONFIG.maxZoom,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
L.control.scale({ metric: true, imperial: false }).addTo(map);

const layerGroups = {};
const layerData = {};
const allFeatures = [];
let activeSearchLayer = null;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[c]));
}

function getFeatureTitle(properties, fallback) {
  return properties.name || properties.full_name || properties["official_name"] ||
         properties["addr:full"] || properties.addr_full || fallback;
}

function makePopup(feature, layerName) {
  const props = feature.properties || {};
  const title = getFeatureTitle(props, layerName);
  const rows = Object.entries(props)
    .filter(([key, value]) => value !== null && value !== "" && !key.startsWith("@"))
    .slice(0, 24)
    .map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`)
    .join("");
  return `<div><strong>${escapeHtml(title)}</strong><p style="font-size:10px;color:#64748b;margin:3px 0 8px">${escapeHtml(layerName)}</p><table class="popup-table">${rows}</table></div>`;
}

function pointIcon(url) {
  return L.icon({
    iconUrl: url, iconSize: [38, 38], iconAnchor: [19, 19],
    popupAnchor: [0, -17], className: "custom-marker"
  });
}

function featureMatches(feature, term) {
  const p = feature.properties || {};
  const text = Object.values(p).filter(v => v !== null && v !== undefined)
    .join(" ").toLocaleLowerCase("es");
  return text.includes(term);
}

function notify(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.style.display = "block";
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => el.style.display = "none", 3500);
}

async function loadLayer(config) {
  const response = await fetch(config.file);
  if (!response.ok) throw new Error(`No se pudo leer ${config.file} (${response.status})`);
  const geojson = await response.json();
  if (!geojson || geojson.type !== "FeatureCollection" || !Array.isArray(geojson.features)) {
    throw new Error(`${config.file} no tiene una estructura FeatureCollection válida`);
  }

  const group = L.geoJSON(geojson, {
    pointToLayer: (feature, latlng) => L.marker(latlng, { icon: pointIcon(config.icon) }),
    style: () => ({
      color: config.color, weight: 1.5, opacity: 0.9,
      fillColor: config.color, fillOpacity: 0.28
    }),
    onEachFeature: (feature, layer) => {
      layer.bindPopup(makePopup(feature, config.name));
      feature.__layerId = config.id;
      allFeatures.push(feature);
    }
  });

  layerGroups[config.id] = group;
  layerData[config.id] = geojson.features;
  group.addTo(map);
  document.getElementById(`count-${config.id}`).textContent = geojson.features.length;
  return geojson.features.length;
}

function setLayerVisibility(id, visible) {
  const group = layerGroups[id];
  if (!group) return;
  if (visible && !map.hasLayer(group)) group.addTo(map);
  if (!visible && map.hasLayer(group)) map.removeLayer(group);
}

function runSearch() {
  const term = document.getElementById("buscador").value.trim().toLocaleLowerCase("es");
  const result = document.getElementById("resultadoBusqueda");
  if (!term) {
    result.textContent = "Escribe un término y presiona Enter.";
    return;
  }

  const matches = allFeatures.filter(f => featureMatches(f, term));
  if (!matches.length) {
    result.textContent = "No se encontraron coincidencias.";
    notify("No se encontraron elementos con ese término.");
    return;
  }

  const first = matches[0];
  const id = first.__layerId;
  const config = CONFIG.layers.find(x => x.id === id);
  const checkbox = document.querySelector(`[data-layer="${id}"]`);
  if (checkbox && !checkbox.checked) {
    checkbox.checked = true;
    setLayerVisibility(id, true);
  }
  const group = layerGroups[id];
  let targetLayer = null;
  group.eachLayer(layer => {
    if (layer.feature === first) targetLayer = layer;
  });

  if (targetLayer) {
    if (targetLayer.getBounds && targetLayer.getBounds().isValid()) {
      map.fitBounds(targetLayer.getBounds(), { maxZoom: 17, padding: [30, 30] });
    } else if (targetLayer.getLatLng) {
      map.setView(targetLayer.getLatLng(), 17);
    }
    targetLayer.openPopup();
  } else if (first.geometry && first.geometry.type === "Point") {
    const [lon, lat] = first.geometry.coordinates;
    map.setView([lat, lon], 17);
  }
  result.textContent = `${matches.length} coincidencia(s). Mostrando la primera: ${getFeatureTitle(first.properties || {}, config.name)}.`;
}

document.getElementById("btnBuscar").addEventListener("click", runSearch);
document.getElementById("buscador").addEventListener("keydown", e => {
  if (e.key === "Enter") runSearch();
});

document.querySelectorAll("[data-layer]").forEach(input => {
  input.addEventListener("change", e => setLayerVisibility(e.target.dataset.layer, e.target.checked));
});

document.getElementById("btnTodas").addEventListener("click", () => {
  document.querySelectorAll("[data-layer]").forEach(input => {
    input.checked = true;
    setLayerVisibility(input.dataset.layer, true);
  });
});

document.getElementById("btnInicio").addEventListener("click", () => {
  map.setView(CONFIG.center, CONFIG.zoom);
});

(async function init() {
  try {
    const counts = await Promise.all(CONFIG.layers.map(async layer => {
      try { return await loadLayer(layer); }
      catch (error) {
        console.error(error);
        notify(`Error en ${layer.name}: revisa los archivos de data.`);
        document.getElementById(`count-${layer.id}`).textContent = "!";
        return 0;
      }
    }));
    const total = counts.reduce((a, b) => a + b, 0);
    document.getElementById("totalRegistros").textContent = total.toLocaleString("es-PE");
    const bounds = L.featureGroup(Object.values(layerGroups)).getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [25, 25], maxZoom: 14 });
    console.info(`WebGIS listo: ${total} elementos en ${CONFIG.layers.length} capas.`);
  } catch (error) {
    console.error(error);
    notify("No se pudo inicializar el visor. Revisa la consola del navegador.");
  }
})();
