// POIs reales desde OpenStreetMap (Overpass API) + ficha informativa.
// NUNCA Google: solo OSM.
import { CONFIG } from "./config.js";
import { getMapa } from "./map.js";

const marcadores = [];
const pois = []; // [{ id, lat, lng, cat, tags, amenity, elMarker }]

export function getPOIs() {
  return pois;
}

// Etiquetas e iconos para categorías comunes de OSM (en español).
const CATEGORIAS = {
  // amenity
  pharmacy: { icono: "💊", etiqueta: "Farmacia" },
  hospital: { icono: "🏥", etiqueta: "Hospital" },
  clinic: { icono: "🏥", etiqueta: "Clínica" },
  doctors: { icono: "🩺", etiqueta: "Consultorio médico" },
  dentist: { icono: "🦷", etiqueta: "Dentista" },
  bank: { icono: "🏦", etiqueta: "Banco" },
  atm: { icono: "🏧", etiqueta: "Cajero" },
  restaurant: { icono: "🍽️", etiqueta: "Restaurante" },
  cafe: { icono: "☕", etiqueta: "Cafetería" },
  bar: { icono: "🍺", etiqueta: "Bar" },
  pub: { icono: "🍺", etiqueta: "Bar / Pub" },
  fast_food: { icono: "🍔", etiqueta: "Comida rápida" },
  nightclub: { icono: "🎶", etiqueta: "Antro / Club" },
  fuel: { icono: "⛽", etiqueta: "Gasolinera" },
  school: { icono: "🏫", etiqueta: "Escuela" },
  university: { icono: "🎓", etiqueta: "Universidad" },
  police: { icono: "🚓", etiqueta: "Policía" },
  place_of_worship: { icono: "⛪", etiqueta: "Lugar de culto" },
  marketplace: { icono: "🛒", etiqueta: "Mercado" },
  cinema: { icono: "🎬", etiqueta: "Cine" },
  parking: { icono: "🅿️", etiqueta: "Estacionamiento" },
  // tourism
  hotel: { icono: "🏨", etiqueta: "Hotel" },
  hostel: { icono: "🛏️", etiqueta: "Hostal" },
  attraction: { icono: "📸", etiqueta: "Atracción turística" },
  museum: { icono: "🏛️", etiqueta: "Museo" },
  artwork: { icono: "🎨", etiqueta: "Arte público" },
  // shop (genérico)
  supermarket: { icono: "🛒", etiqueta: "Supermercado" },
  convenience: { icono: "🏪", etiqueta: "Tienda de conveniencia" },
  clothes: { icono: "👕", etiqueta: "Ropa" },
  bakery: { icono: "🥖", etiqueta: "Panadería" },
};

function clasificar(tags) {
  for (const clave of ["amenity", "tourism", "shop"]) {
    const val = tags[clave];
    if (val) {
      const cat = CATEGORIAS[val];
      if (cat) return cat;
      // Categoría conocida pero sin entrada específica
      const etiquetaGenerica =
        clave === "shop"
          ? "Tienda"
          : clave === "tourism"
            ? "Turismo"
            : "Servicio";
      return { icono: "📍", etiqueta: `${etiquetaGenerica} (${val})` };
    }
  }
  return { icono: "📍", etiqueta: "Lugar" };
}

function construirConsulta() {
  const { centro, radioMetros } = CONFIG.zona;
  const r = radioMetros;
  const c = `${centro.lat},${centro.lng}`;
  // Solo POIs con nombre, para que la ficha tenga contenido útil.
  return `
    [out:json][timeout:${CONFIG.overpass.timeoutSeg}];
    (
      node(around:${r},${c})[amenity][name];
      node(around:${r},${c})[shop][name];
      node(around:${r},${c})[tourism][name];
      way(around:${r},${c})[amenity][name];
      way(around:${r},${c})[tourism][name];
    );
    out center 200;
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

export async function cargarPOIs(onFicha) {
  const consulta = construirConsulta();
  let datos;
  try {
    datos = await pedirOverpass(consulta, CONFIG.overpass.endpoint);
  } catch (e) {
    // Reintento con endpoint de respaldo.
    datos = await pedirOverpass(consulta, CONFIG.overpass.endpointBackup);
  }

  const mapa = getMapa();
  const elementos = datos.elements || [];
  let agregados = 0;

  for (const el of elementos) {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (lat == null || lng == null) continue;

    const tags = el.tags || {};
    const cat = clasificar(tags);

    const elMarker = document.createElement("div");
    elMarker.className = "poi-marker";
    elMarker.innerHTML = `<span>${cat.icono}</span>`;
    elMarker.title = tags.name || cat.etiqueta;

    const marcador = new maplibregl.Marker({ element: elMarker, anchor: "bottom" })
      .setLngLat([lng, lat])
      .addTo(mapa);

    elMarker.addEventListener("click", (ev) => {
      ev.stopPropagation();
      onFicha({ el, tags, cat, lat, lng });
    });

    marcadores.push(marcador);
    pois.push({
      id: `${el.type}/${el.id}`,
      lat,
      lng,
      cat,
      tags,
      amenity: tags.amenity || null,
      elMarker,
    });
    agregados++;
  }

  return agregados;
}

// Marca visualmente un POI como visitado (para las misiones).
export function marcarVisitado(id) {
  const poi = pois.find((p) => p.id === id);
  if (poi && poi.elMarker) poi.elMarker.classList.add("poi-visitado");
}

// Resalta los POIs objetivo de una misión (p. ej. todas las farmacias).
export function resaltarCategoria(amenityValor) {
  for (const p of pois) {
    if (p.amenity === amenityValor) p.elMarker.classList.add("poi-objetivo");
  }
}

// ====== Ficha informativa ======
const FICHA_CAMPOS = [
  ["addr", "Dirección", (t) => direccion(t)],
  ["opening_hours", "Horario", (t) => t.opening_hours],
  ["phone", "Teléfono", (t) => t.phone || t["contact:phone"]],
  ["website", "Sitio web", (t) => t.website || t["contact:website"], true],
  ["cuisine", "Cocina", (t) => t.cuisine?.replace(/_/g, " ")],
  ["brand", "Marca", (t) => t.brand],
];

function direccion(t) {
  const calle = t["addr:street"];
  const num = t["addr:housenumber"];
  if (calle && num) return `${calle} ${num}`;
  return calle || null;
}

export function mostrarFicha({ el, tags, cat }) {
  const ficha = document.getElementById("ficha");
  document.getElementById("ficha-icono").textContent = cat.icono;
  document.getElementById("ficha-nombre").textContent =
    tags.name || cat.etiqueta;
  document.getElementById("ficha-tipo").textContent = cat.etiqueta;

  const dl = document.getElementById("ficha-datos");
  dl.innerHTML = "";
  for (const [, etiqueta, fn, esEnlace] of FICHA_CAMPOS) {
    const valor = fn(tags);
    if (!valor) continue;
    const fila = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = etiqueta;
    const dd = document.createElement("dd");
    if (esEnlace) {
      const a = document.createElement("a");
      a.href = valor.startsWith("http") ? valor : `https://${valor}`;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = valor;
      dd.appendChild(a);
    } else {
      dd.textContent = valor;
    }
    fila.append(dt, dd);
    dl.appendChild(fila);
  }
  if (!dl.children.length) {
    const fila = document.createElement("div");
    fila.innerHTML = `<dd>Sin datos adicionales en OpenStreetMap.</dd>`;
    dl.appendChild(fila);
  }

  const enlace = document.getElementById("ficha-osm");
  enlace.href = `https://www.openstreetmap.org/${el.type}/${el.id}`;

  ficha.classList.remove("oculto");
}

export function cerrarFicha() {
  document.getElementById("ficha").classList.add("oculto");
}
