// Mundo físico: geometría real de OSM (edificios) para colisiones + límite de
// la colonia. Datos vía Overpass API (OpenStreetMap). NUNCA Google.
import { CONFIG } from "./config.js";
import { getMapa } from "./map.js";
import {
  distanciaMetros,
  puntoEnPoligono,
  bboxDePoligono,
  bboxContiene,
  circuloGeoJSON,
} from "./geo.js";

let edificios = []; // [{ poligono:[{lat,lon}], bbox }]

function consultaEdificios() {
  const { centro, radioMetros } = CONFIG.zona;
  const c = `${centro.lat},${centro.lng}`;
  return `
    [out:json][timeout:${CONFIG.overpass.timeoutSeg}];
    (
      way(around:${radioMetros},${c})[building];
    );
    out geom 1200;
  `;
}

async function pedirOverpass(consulta, endpoint) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "data=" + encodeURIComponent(consulta),
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  return res.json();
}

// Descarga los edificios de la zona, los guarda para colisiones y los dibuja.
export async function cargarMundo() {
  const consulta = consultaEdificios();
  let datos;
  try {
    datos = await pedirOverpass(consulta, CONFIG.overpass.endpoint);
  } catch (e) {
    datos = await pedirOverpass(consulta, CONFIG.overpass.endpointBackup);
  }

  edificios = [];
  const features = [];
  for (const el of datos.elements || []) {
    if (el.type !== "way" || !Array.isArray(el.geometry)) continue;
    const poligono = el.geometry
      .filter((p) => p.lat != null && p.lon != null)
      .map((p) => ({ lat: p.lat, lon: p.lon }));
    if (poligono.length < 3) continue;

    edificios.push({ poligono, bbox: bboxDePoligono(poligono) });
    features.push({
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [poligono.map((p) => [p.lon, p.lat])],
      },
      properties: {},
    });
  }

  dibujarEdificios(features);
  dibujarLimite();
  return edificios.length;
}

function dibujarEdificios(features) {
  const mapa = getMapa();
  const data = { type: "FeatureCollection", features };
  if (mapa.getSource("edificios")) {
    mapa.getSource("edificios").setData(data);
    return;
  }
  mapa.addSource("edificios", { type: "geojson", data });
  mapa.addLayer({
    id: "edificios-relleno",
    type: "fill",
    source: "edificios",
    paint: { "fill-color": "#3a4151", "fill-opacity": 0.55 },
  });
  mapa.addLayer({
    id: "edificios-borde",
    type: "line",
    source: "edificios",
    paint: { "line-color": "#525c70", "line-width": 1 },
  });
}

function dibujarLimite() {
  const { centro, radioMetros } = CONFIG.zona;
  const anillo = circuloGeoJSON(centro.lat, centro.lng, radioMetros);
  const mapa = getMapa();
  const data = {
    type: "Feature",
    geometry: { type: "LineString", coordinates: anillo },
    properties: {},
  };
  if (mapa.getSource("limite")) {
    mapa.getSource("limite").setData(data);
    return;
  }
  mapa.addSource("limite", { type: "geojson", data });
  mapa.addLayer({
    id: "limite-linea",
    type: "line",
    source: "limite",
    paint: {
      "line-color": "#ffcf33",
      "line-width": 3,
      "line-dasharray": [2, 2],
      "line-opacity": 0.8,
    },
  });
}

// ¿La posición choca con algún edificio?
export function hayColision(lat, lng) {
  if (!CONFIG.colision.activa) return false;
  for (const ed of edificios) {
    if (!bboxContiene(ed.bbox, lat, lng)) continue;
    if (puntoEnPoligono(lat, lng, ed.poligono)) return true;
  }
  return false;
}

// ¿La posición sigue dentro del límite de la colonia?
export function dentroDeLimite(lat, lng) {
  const { centro, radioMetros } = CONFIG.zona;
  const d = distanciaMetros(centro.lat, centro.lng, lat, lng);
  return d <= radioMetros - CONFIG.colision.margenLimiteM;
}

export function numEdificios() {
  return edificios.length;
}
