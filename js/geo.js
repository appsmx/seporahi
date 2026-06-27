// Utilidades geográficas reutilizables (colisiones, límites, distancias).
// Trabajamos en grados lat/lng reales de OpenStreetMap.

export const METROS_POR_GRADO_LAT = 111320;

const rad = (g) => (g * Math.PI) / 180;

// Distancia aproximada en metros entre dos coordenadas (equirectangular).
// Suficientemente precisa a escala de barrio (<2 km).
export function distanciaMetros(aLat, aLng, bLat, bLng) {
  const R = 6371000;
  const x = rad(bLng - aLng) * Math.cos(rad((aLat + bLat) / 2));
  const y = rad(bLat - aLat);
  return Math.hypot(x, y) * R;
}

// ¿El punto (lat,lng) está dentro del polígono?
// poligono: array de {lat, lon}. Algoritmo de ray-casting (lng=x, lat=y).
export function puntoEnPoligono(lat, lng, poligono) {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i].lon;
    const yi = poligono[i].lat;
    const xj = poligono[j].lon;
    const yj = poligono[j].lat;
    const cruza =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (cruza) dentro = !dentro;
  }
  return dentro;
}

// Caja envolvente (bounding box) de un polígono de {lat, lon}.
export function bboxDePoligono(poligono) {
  let minLat = Infinity,
    minLng = Infinity,
    maxLat = -Infinity,
    maxLng = -Infinity;
  for (const p of poligono) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLng) minLng = p.lon;
    if (p.lon > maxLng) maxLng = p.lon;
  }
  return { minLat, minLng, maxLat, maxLng };
}

export function bboxContiene(bbox, lat, lng) {
  return (
    lat >= bbox.minLat &&
    lat <= bbox.maxLat &&
    lng >= bbox.minLng &&
    lng <= bbox.maxLng
  );
}

// Genera un anillo (polígono) circular de N puntos alrededor de un centro,
// con radio en metros. Devuelve coordenadas [lng, lat] (formato GeoJSON).
export function circuloGeoJSON(centroLat, centroLng, radioM, puntos = 72) {
  const coords = [];
  const dLat = radioM / METROS_POR_GRADO_LAT;
  const dLng = radioM / (METROS_POR_GRADO_LAT * Math.cos(rad(centroLat)));
  for (let i = 0; i <= puntos; i++) {
    const t = (i / puntos) * 2 * Math.PI;
    coords.push([centroLng + dLng * Math.cos(t), centroLat + dLat * Math.sin(t)]);
  }
  return coords;
}
