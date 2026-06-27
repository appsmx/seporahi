// Mini-misión de la Fase 2: "visita N farmacias" (o la categoría configurada).
// Detecta por proximidad real entre el jugador y los POIs de OpenStreetMap.
import { CONFIG } from "./config.js";
import { getPOIs, marcarVisitado, resaltarCategoria } from "./poi.js";
import { distanciaMetros } from "./geo.js";

let estado = null;
let intervalo = null;

function pintarHUD() {
  const el = document.getElementById("mision");
  if (!el) return;
  if (!estado || estado.objetivo === 0) {
    el.classList.add("oculto");
    return;
  }
  el.classList.remove("oculto");
  if (estado.completada) {
    el.innerHTML = `✅ Misión completada · ${estado.objetivo} ${estado.etiqueta} visitadas`;
    el.classList.add("mision-ok");
  } else {
    el.innerHTML = `🎯 Visita ${estado.objetivo} ${estado.etiqueta} <b>(${estado.visitadas.size}/${estado.objetivo})</b>`;
  }
}

// Inicia la misión. `onAviso(texto)` muestra mensajes en el HUD.
export function iniciarMision(jugador, onAviso = () => {}) {
  const m = CONFIG.mision;
  const candidatos = getPOIs().filter((p) => p.amenity === m.categoria);

  // Ajusta el objetivo al número real disponible en la zona.
  const objetivo = Math.min(m.objetivo, candidatos.length);

  estado = {
    etiqueta: m.etiqueta,
    categoria: m.categoria,
    objetivo,
    visitadas: new Set(),
    completada: objetivo === 0,
    candidatos,
  };

  resaltarCategoria(m.categoria);
  pintarHUD();

  if (objetivo === 0) {
    onAviso(`No hay ${m.etiqueta} mapeadas en esta zona. ¡Explora libremente!`);
    return;
  }

  detener();
  intervalo = setInterval(() => comprobar(jugador, onAviso), 400);
}

function comprobar(jugador, onAviso) {
  if (!estado || estado.completada) return;
  const { lat, lng } = jugador.posicion();
  const r = CONFIG.mision.radioVisitaM;

  for (const poi of estado.candidatos) {
    if (estado.visitadas.has(poi.id)) continue;
    const d = distanciaMetros(lat, lng, poi.lat, poi.lng);
    if (d <= r) {
      estado.visitadas.add(poi.id);
      marcarVisitado(poi.id);
      const nombre = poi.tags.name || "Farmacia";
      pintarHUD();
      if (estado.visitadas.size >= estado.objetivo) {
        estado.completada = true;
        pintarHUD();
        detener();
        onAviso(`✅ ¡Misión completada! Visitaste ${estado.objetivo} ${estado.etiqueta}.`);
      } else {
        onAviso(`✔️ ${nombre} visitada (${estado.visitadas.size}/${estado.objetivo})`);
      }
      break;
    }
  }
}

export function detener() {
  if (intervalo) {
    clearInterval(intervalo);
    intervalo = null;
  }
}
