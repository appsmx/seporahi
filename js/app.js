// Orquestador de "Calles Reales" — Fase 2.
// Fase 1: mapa real + jugador + fichas de POI.
// Fase 2: colisiones con edificios OSM, límite de la colonia, mini-misión y
//         selector de colonia (TJ / Rosarito).
import { CONFIG, seleccionarZona } from "./config.js";
import { crearMapa, getMapa, esperarCarga } from "./map.js";
import { Jugador } from "./player.js";
import { cargarPOIs, mostrarFicha, cerrarFicha } from "./poi.js";
import { cargarMundo } from "./world.js";
import { iniciarMision } from "./mission.js";

let jugador = null;
let zonaElegida = CONFIG.zona.id; // por defecto: TJ Centro

function aviso(texto, ms = 2800) {
  const el = document.getElementById("hud-aviso");
  el.textContent = texto;
  el.classList.add("visible");
  clearTimeout(aviso._t);
  aviso._t = setTimeout(() => el.classList.remove("visible"), ms);
}

function construirSelectorZona() {
  const cont = document.getElementById("selector-zona");
  cont.innerHTML = "";
  for (const id of Object.keys(CONFIG.zonas)) {
    const z = CONFIG.zonas[id];
    const btn = document.createElement("button");
    btn.className = "zona-btn" + (id === zonaElegida ? " activa" : "");
    btn.dataset.id = id;
    btn.innerHTML = `<strong>${z.ciudad}</strong><span>${z.nombre}</span>`;
    btn.addEventListener("click", () => {
      zonaElegida = id;
      cont
        .querySelectorAll(".zona-btn")
        .forEach((b) => b.classList.toggle("activa", b.dataset.id === id));
    });
    cont.appendChild(btn);
  }
}

function pintarCreditos() {
  document.getElementById("credito-mapa").innerHTML = CONFIG.tiles.atribucion;
}

async function iniciarJuego() {
  // Fija la colonia elegida ANTES de crear el mapa / jugador.
  seleccionarZona(zonaElegida);
  document.getElementById("hud-zona").textContent = CONFIG.zona.nombre;
  document.getElementById("splash").classList.add("oculto");

  crearMapa("map");
  await esperarCarga();

  // Cargar la geometría real (edificios) para colisiones + límite.
  aviso("Cargando calles y edificios reales (OpenStreetMap)…", 4000);
  try {
    const n = await cargarMundo();
    aviso(`${n} edificios cargados · no puedes atravesarlos`);
  } catch (e) {
    console.error("Mundo:", e);
    aviso("No se pudo cargar la geometría (Overpass). Sin colisiones por ahora.", 4500);
  }

  // El jugador se crea después de fijar la zona (lee CONFIG.zona.centro).
  jugador = new Jugador();
  jugador.iniciar();

  document.getElementById("btn-recentrar").addEventListener("click", () => {
    const { lat, lng } = jugador.posicion();
    getMapa().easeTo({ center: [lng, lat], zoom: CONFIG.vista.zoom });
  });

  // Cargar POIs reales desde OSM.
  try {
    const n = await cargarPOIs((datosPoi) => mostrarFicha(datosPoi));
    aviso(`${n} lugares reales cargados · tócalos para ver su ficha`);
  } catch (e) {
    console.error("POIs:", e);
    aviso("No se pudieron cargar los POIs (Overpass). Reintenta más tarde.", 5000);
  }

  // Iniciar la mini-misión (visita N farmacias).
  iniciarMision(jugador, (txt) => aviso(txt, 3200));
}

function registrarSW() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch((e) => {
        console.warn("SW no registrado:", e);
      });
    });
  }
}

function init() {
  construirSelectorZona();
  pintarCreditos();
  registrarSW();

  document.getElementById("btn-jugar").addEventListener("click", iniciarJuego);

  document.getElementById("ficha-cerrar").addEventListener("click", cerrarFicha);
  document.getElementById("ficha").addEventListener("click", (e) => {
    if (e.target.id === "ficha") cerrarFicha();
  });
}

init();
