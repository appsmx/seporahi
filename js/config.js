// Configuración central del mundo de "Calles Reales".
// La memoria del proyecto vive en GAME_DESIGN.md / PROGRESO.md / steering.

export const CONFIG = {
  // Zona de arranque (Fase 1): Zona Centro, Tijuana (Av. Revolución).
  zona: {
    nombre: "Zona Centro, Tijuana (Av. Revolución)",
    centro: { lat: 32.5325, lng: -117.0382 },
    // Radio (m) alrededor del centro donde buscamos POIs y limitamos el mundo.
    radioMetros: 600,
  },

  // Vista del mapa: top-down (cenital), sin inclinación.
  vista: {
    zoom: 17,
    minZoom: 15,
    maxZoom: 19,
    pitch: 0,
    bearing: 0,
  },

  // Velocidad del jugador en metros por segundo (a pie, estilo GTA top-down).
  jugador: {
    velocidadMs: 18,
  },

  // Overpass API (OpenStreetMap). NUNCA Google.
  overpass: {
    endpoint: "https://overpass-api.de/api/interpreter",
    // Endpoint de respaldo si el principal está saturado.
    endpointBackup: "https://overpass.kumi.systems/api/interpreter",
    timeoutSeg: 25,
  },

  // Teselas base: CARTO Voyager (derivadas de OSM, sin API key).
  // Atribución obligatoria de OSM + CARTO.
  tiles: {
    urls: [
      "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    ],
    tileSize: 256,
    atribucion:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · © <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',
  },
};
