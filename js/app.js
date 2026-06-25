// Orquestador de "Calles Reales" — Fase 1.
import { CONFIG } from "./config.js";
import { crearMapa, getMapa, esperarCarga } from "./map.js";
import { Jugador } from "./player.js";
import { cargarPOIs, mostrarFicha, cerrarFicha } from "./poi.js";

let jugador = null;

function aviso(texto, ms = 2600) {
  const el = document.getElementById("hud-aviso");
  el.textContent = texto;
  el.classList.add("visible");
  clearTimeout(aviso._t);
  aviso._t = setTimeout(() => el.classList.remove("visible"), ms);
}

function pintarCreditos() {
  const c = CONFIG.tiles.atribucion;
  document.getElementById("credito-mapa").innerHTML = c;
  document.getElementById("hud-zona").textContent = CONFIG.zona.nombre;
  document.getElementById("splash-zona").textContent =
    "Zona: " + CONFIG.zona.nombre;
}

async function iniciarJuego() {
  document.getElementById("splash").classList.add("oculto");

  crearMapa("map");
  await esperarCarga();

  jugador = new Jugador();
  jugador.iniciar();

  // Botón recentrar
  document.getElementById("btn-recentrar").addEventListener("click", () => {
    const { lat, lng } = jugador.posicion();
    getMapa().easeTo({ center: [lng, lat], zoom: CONFIG.vista.zoom });
  });

  // Cargar POIs reales desde OSM
  aviso("Cargando lugares reales de OpenStreetMap…", 4000);
  try {
    const n = await cargarPOIs((datosPoi) => mostrarFicha(datosPoi));
    aviso(`${n} lugares reales cargados · tócalos para ver su ficha`);
  } catch (e) {
    console.error(e);
    aviso("No se pudieron cargar los POIs (Overpass). Reintenta más tarde.", 5000);
  }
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
  pintarCreditos();
  registrarSW();

  document.getElementById("btn-jugar").addEventListener("click", iniciarJuego);

  // Cerrar ficha
  document.getElementById("ficha-cerrar").addEventListener("click", cerrarFicha);
  document.getElementById("ficha").addEventListener("click", (e) => {
    if (e.target.id === "ficha") cerrarFicha();
  });
}

init();
