// Vehículos (Fase 3). Datos puramente de juego; se generan en posiciones
// libres (sobre calle, no dentro de edificios) de la colonia activa.
import { CONFIG } from "./config.js";
import { distanciaMetros, METROS_POR_GRADO_LAT } from "./geo.js";

const COLORES = [0x3b82f6, 0xef4444, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899];

let vehiculos = [];

export function getVehiculos() {
  return vehiculos;
}

// Genera vehículos en puntos libres. `esLibre(lat,lng)` decide si una posición
// es válida (fuera de edificios y dentro del límite).
export function generarVehiculos(esLibre) {
  vehiculos = [];
  const { centro, radioMetros } = CONFIG.zona;
  const objetivo = CONFIG.vehiculo.cantidad;
  const cosLat = Math.cos((centro.lat * Math.PI) / 180);

  let intentos = 0;
  while (vehiculos.length < objetivo && intentos < objetivo * 80) {
    intentos++;
    const ang = Math.random() * 2 * Math.PI;
    const dist = 40 + Math.random() * (radioMetros * 0.7);
    const lat = centro.lat + (dist * Math.sin(ang)) / METROS_POR_GRADO_LAT;
    const lng =
      centro.lng + (dist * Math.cos(ang)) / (METROS_POR_GRADO_LAT * cosLat);
    if (esLibre && !esLibre(lat, lng)) continue;
    vehiculos.push({
      id: vehiculos.length,
      lat,
      lng,
      heading: Math.random() * 360,
      color: COLORES[vehiculos.length % COLORES.length],
      ocupado: false,
    });
  }
  return vehiculos.length;
}

// Vehículo libre más cercano dentro de `maxM` metros (o null).
export function vehiculoCercanoLibre(lat, lng, maxM) {
  let mejor = null;
  let mejorDist = Infinity;
  for (const v of vehiculos) {
    if (v.ocupado) continue;
    const d = distanciaMetros(lat, lng, v.lat, v.lng);
    if (d <= maxM && d < mejorDist) {
      mejorDist = d;
      mejor = v;
    }
  }
  return mejor;
}
