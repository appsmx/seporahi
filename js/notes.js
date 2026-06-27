// Notas de la comunidad (comentarios + foto opcional) ancladas a puntos del
// mapa o a POIs reales. Se guardan en localStorage (por colonia) para que
// persistan al reabrir el juego.
//
// IMPORTANTE: al ser una PWA sin backend, las notas viven en ESTE dispositivo.
// Para compartirlas con otra persona hay "Exportar / Importar" (archivo JSON).
// El compartir automático entre usuarios requeriría un backend (ver PROGRESO).
import { getMapa } from "./map.js";

let ctx = { jugador: null, onAviso: () => {} };
let zonaActual = "default";
let notas = [];
let marcadores = [];

const FOTO_MAX_LADO = 900; // px
const FOTO_CALIDAD = 0.7;

function clave() {
  return `cr_notas_${zonaActual}`;
}

function cargarDeStorage() {
  try {
    notas = JSON.parse(localStorage.getItem(clave()) || "[]");
  } catch {
    notas = [];
  }
}

function guardarEnStorage() {
  try {
    localStorage.setItem(clave(), JSON.stringify(notas));
    return true;
  } catch (e) {
    ctx.onAviso("No se pudo guardar (¿memoria llena por las fotos?).");
    return false;
  }
}

export function iniciarNotas(contexto) {
  ctx = { ...ctx, ...contexto };
  _cablearUI();
}

export function cargarNotas(zonaId) {
  zonaActual = zonaId || "default";
  cargarDeStorage();
  redibujarMarcadores();
  return notas.length;
}

export function notasDePoi(poiId) {
  return notas.filter((n) => n.poiId === poiId);
}

// ====== Marcadores en el mapa ======
function redibujarMarcadores() {
  marcadores.forEach((m) => m.remove());
  marcadores = [];
  const mapa = getMapa();
  if (!mapa) return;
  for (const n of notas) marcadorDeNota(n);
}

function marcadorDeNota(n) {
  const el = document.createElement("div");
  el.className = "nota-marker";
  el.innerHTML = `<span>${n.foto ? "📷" : "💬"}</span>`;
  el.title = "Nota de la comunidad";
  el.addEventListener("click", (ev) => {
    ev.stopPropagation();
    abrirVista(n);
  });
  const marcador = new maplibregl.Marker({ element: el, anchor: "bottom" })
    .setLngLat([n.lng, n.lat])
    .addTo(getMapa());
  marcadores.push(marcador);
}

// ====== Compresión de foto ======
function comprimirImagen(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const escala = Math.min(1, FOTO_MAX_LADO / Math.max(width, height));
        width = Math.round(width * escala);
        height = Math.round(height * escala);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", FOTO_CALIDAD));
      };
      img.onerror = () => resolve(null);
      img.src = lector.result;
    };
    lector.onerror = () => resolve(null);
    lector.readAsDataURL(file);
  });
}

// ====== Formulario de alta ======
let pendiente = null; // { poiId, poiNombre, lat, lng }

// opts opcional: { poiId, poiNombre, lat, lng }. Si no hay lat/lng usa al jugador.
export function abrirFormulario(opts = {}) {
  let { lat, lng } = opts;
  if (lat == null || lng == null) {
    if (ctx.jugador) {
      const p = ctx.jugador.posicion();
      lat = p.lat;
      lng = p.lng;
    } else {
      const c = getMapa().getCenter();
      lat = c.lat;
      lng = c.lng;
    }
  }
  pendiente = {
    poiId: opts.poiId || null,
    poiNombre: opts.poiNombre || null,
    lat,
    lng,
  };

  document.getElementById("nota-texto").value = "";
  const inputFoto = document.getElementById("nota-foto");
  if (inputFoto) inputFoto.value = "";
  const prev = document.getElementById("nota-foto-preview");
  prev.style.display = "none";
  prev.src = "";
  document.getElementById("nota-form-destino").textContent = opts.poiNombre
    ? `Comentario sobre: ${opts.poiNombre}`
    : "Nota en tu ubicación actual";
  document.getElementById("nota-form").classList.remove("oculto");
}

function cerrarFormulario() {
  document.getElementById("nota-form").classList.add("oculto");
  pendiente = null;
}

async function guardarNota() {
  if (!pendiente) return;
  const texto = document.getElementById("nota-texto").value.trim();
  const file = document.getElementById("nota-foto").files[0];
  if (!texto && !file) {
    ctx.onAviso("Escribe un comentario o añade una foto.");
    return;
  }
  const foto = await comprimirImagen(file);
  const nota = {
    id: "n" + Date.now() + Math.random().toString(36).slice(2, 7),
    lat: pendiente.lat,
    lng: pendiente.lng,
    texto,
    foto,
    poiId: pendiente.poiId,
    poiNombre: pendiente.poiNombre,
    fecha: new Date().toISOString(),
  };
  notas.push(nota);
  if (guardarEnStorage()) {
    marcadorDeNota(nota);
    ctx.onAviso("📝 Comentario guardado en este punto");
  }
  cerrarFormulario();
}

// ====== Vista de una nota ======
export function abrirVista(n) {
  document.getElementById("nota-vista-lugar").textContent =
    n.poiNombre || "Nota en el mapa";
  document.getElementById("nota-vista-fecha").textContent = new Date(
    n.fecha,
  ).toLocaleString("es-MX");
  document.getElementById("nota-vista-texto").textContent =
    n.texto || "(sin texto)";
  const img = document.getElementById("nota-vista-foto");
  if (n.foto) {
    img.src = n.foto;
    img.style.display = "block";
  } else {
    img.style.display = "none";
    img.src = "";
  }
  document.getElementById("nota-vista").classList.remove("oculto");
}

function cerrarVista() {
  document.getElementById("nota-vista").classList.add("oculto");
}

// ====== Exportar / Importar (compartir sin backend) ======
function exportar() {
  if (!notas.length) {
    ctx.onAviso("No hay notas que exportar todavía.");
    return;
  }
  const blob = new Blob([JSON.stringify(notas, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `calles-reales-notas-${zonaActual}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importar(file) {
  if (!file) return;
  const lector = new FileReader();
  lector.onload = () => {
    try {
      const arr = JSON.parse(lector.result);
      if (!Array.isArray(arr)) throw new Error("Formato inválido");
      const ids = new Set(notas.map((n) => n.id));
      let nuevas = 0;
      for (const n of arr) {
        if (n && n.id && !ids.has(n.id) && n.lat != null && n.lng != null) {
          notas.push(n);
          nuevas++;
        }
      }
      guardarEnStorage();
      redibujarMarcadores();
      ctx.onAviso(`Importadas ${nuevas} notas`);
    } catch (e) {
      ctx.onAviso("Archivo de notas inválido.");
    }
  };
  lector.readAsText(file);
}

// ====== Cableado de la UI ======
function _cablearUI() {
  const btnNota = document.getElementById("btn-nota");
  if (btnNota) btnNota.addEventListener("click", () => abrirFormulario());

  document
    .getElementById("nota-form-guardar")
    .addEventListener("click", guardarNota);
  document
    .getElementById("nota-form-cancelar")
    .addEventListener("click", cerrarFormulario);
  document
    .getElementById("nota-vista-cerrar")
    .addEventListener("click", cerrarVista);

  // Vista previa de la foto elegida.
  const inputFoto = document.getElementById("nota-foto");
  inputFoto.addEventListener("change", () => {
    const f = inputFoto.files[0];
    const prev = document.getElementById("nota-foto-preview");
    if (f) {
      prev.src = URL.createObjectURL(f);
      prev.style.display = "block";
    } else {
      prev.style.display = "none";
    }
  });

  document.getElementById("nota-exportar").addEventListener("click", exportar);
  const inputImp = document.getElementById("nota-importar-file");
  inputImp.addEventListener("change", () => importar(inputImp.files[0]));
}
