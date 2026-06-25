// Configuración del mapa base con MapLibre GL JS.
// Datos: OpenStreetMap (teselas CARTO Voyager). Vista cenital (top-down).
import { CONFIG } from "./config.js";

let map = null;

export function crearMapa(contenedorId = "map") {
  const { centro } = CONFIG.zona;
  const v = CONFIG.vista;

  map = new maplibregl.Map({
    container: contenedorId,
    style: {
      version: 8,
      sources: {
        "osm-carto": {
          type: "raster",
          tiles: CONFIG.tiles.urls,
          tileSize: CONFIG.tiles.tileSize,
          attribution: CONFIG.tiles.atribucion,
        },
      },
      layers: [
        {
          id: "fondo",
          type: "background",
          paint: { "background-color": "#0f1115" },
        },
        { id: "osm-carto", type: "raster", source: "osm-carto" },
      ],
    },
    center: [centro.lng, centro.lat],
    zoom: v.zoom,
    minZoom: v.minZoom,
    maxZoom: v.maxZoom,
    pitch: v.pitch,
    bearing: v.bearing,
    // El jugador controla la cámara: desactivamos interacciones que la peleen.
    dragRotate: false,
    pitchWithRotate: false,
    touchZoomRotate: true,
    doubleClickZoom: false,
    attributionControl: false,
  });

  // Sin rotación: norte siempre arriba (clave para el control top-down).
  map.touchZoomRotate.disableRotation();
  map.keyboard.disable(); // el teclado lo usa el jugador, no el mapa

  return map;
}

export function getMapa() {
  return map;
}

// Metros por pixel en la latitud actual y zoom actual (Web Mercator).
export function metrosPorPixel() {
  const lat = map.getCenter().lat;
  const zoom = map.getZoom();
  return (
    (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom)
  );
}

export function esperarCarga() {
  return new Promise((resolve) => {
    if (map.loaded()) resolve();
    else map.once("load", resolve);
  });
}
