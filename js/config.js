// Configuración central del mundo de "Calles Reales".
// La memoria del proyecto vive en GAME_DESIGN.md / PROGRESO.md / steering.

export const CONFIG = {
  // Colonias jugables (selector en el inicio). Datos: OpenStreetMap.
  zonas: {
    tj_centro: {
      id: "tj_centro",
      nombre: "Zona Centro, Tijuana (Av. Revolución)",
      ciudad: "Tijuana",
      centro: { lat: 32.5325, lng: -117.0382 },
      radioMetros: 600,
    },
    rosarito_centro: {
      id: "rosarito_centro",
      nombre: "Centro de Rosarito (Blvd. Benito Juárez)",
      ciudad: "Rosarito",
      centro: { lat: 32.3625, lng: -117.0555 },
      radioMetros: 700,
    },
  },

  // Zona activa (se asigna al elegir colonia en el inicio).
  // Por defecto: Zona Centro de Tijuana (zona de arranque de la Fase 1).
  zona: {
    id: "tj_centro",
    nombre: "Zona Centro, Tijuana (Av. Revolución)",
    ciudad: "Tijuana",
    centro: { lat: 32.5325, lng: -117.0382 },
    // Radio (m) alrededor del centro donde buscamos POIs y limitamos el mundo.
    radioMetros: 600,
  },

  // Colisiones con la geometría real de OSM (edificios).
  colision: {
    activa: true,
    // Margen (m) extra del borde para que el jugador no se pegue al límite.
    margenLimiteM: 8,
  },

  // Mini-misión de la Fase 2.
  mision: {
    categoria: "pharmacy", // amenity de OSM
    etiqueta: "farmacias",
    objetivo: 3, // se ajusta al número real disponible en la zona
    radioVisitaM: 22, // distancia para "visitar" un POI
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

  // Vehículos (Fase 3): se generan en calles libres de la colonia.
  vehiculo: {
    velocidadMs: 34, // más rápido que a pie
    cantidad: 6, // cuántos coches generar
    distanciaSubirM: 16, // distancia para poder abordar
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


// Fija la colonia activa a partir de su id (muta CONFIG.zona en el sitio para
// que el resto de módulos, que leen CONFIG.zona en tiempo de ejecución, la usen).
export function seleccionarZona(id) {
  const z = CONFIG.zonas[id];
  if (!z) return CONFIG.zona;
  CONFIG.zona = {
    id: z.id,
    nombre: z.nombre,
    ciudad: z.ciudad,
    centro: { lat: z.centro.lat, lng: z.centro.lng },
    radioMetros: z.radioMetros,
  };
  return CONFIG.zona;
}
