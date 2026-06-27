# PROGRESO.md — "Calles Reales"

> Bitácora del proyecto. Se actualiza al final de cada sesión.

## Estado general
- **Fase actual:** Fase 2 — colisiones, límites y mini-misiones. ✅ completada.
- **Zonas jugables:** Zona Centro TJ (`32.5325,-117.0382`, r=600 m) y Centro de
  Rosarito (`32.3625,-117.0555`, r=700 m). Selector en el inicio.

## Sesión 1 ✅ (completada)
Objetivos de la sesión:
1. [x] Elegir colonia concreta y coordenadas → Zona Centro TJ, `32.5325,-117.0382`.
2. [x] Montar esqueleto PWA (manifest, service worker, instalable).
3. [x] Mostrar el mapa real de la zona y mover un personaje por ella.
4. [x] Tocar un POI real y mostrar su ficha informativa.

### Qué se construyó
- **Memoria del proyecto:** `.kiro/steering/proyecto.md`, `GAME_DESIGN.md`,
  este `PROGRESO.md` (el repo estaba vacío).
- **PWA:** `index.html`, `manifest.webmanifest`, `sw.js` (cache de shell +
  teselas, offline parcial), iconos SVG (normal + maskable).
- **Mapa:** MapLibre GL JS (CDN) con teselas CARTO Voyager (OSM), vista cenital,
  norte fijo. Crédito `© OpenStreetMap contributors` siempre visible.
- **Jugador:** `js/player.js` — movimiento top-down continuo (WASD/flechas +
  D-pad táctil); la cámara sigue al jugador (avatar fijo al centro, con
  orientación según el rumbo).
- **POIs:** `js/poi.js` — consulta a Overpass API (nodos/vías con `amenity`,
  `shop`, `tourism` y nombre en 600 m), marcadores con icono por categoría, y
  ficha informativa (dirección, horario, teléfono, web, enlace a OSM).

### Validación
- `node --check` OK en todos los `.js` y `sw.js`; `manifest.webmanifest` JSON OK.
- Overpass probado contra la zona: respuesta 200 con POIs reales.
  (Los servidores públicos de Overpass aplican rate-limit; el código reintenta
  con un endpoint de respaldo y muestra aviso si falla.)

### Notas / limitaciones conocidas
- No hay colisiones todavía: el jugador atraviesa edificios (planeado Fase 2).
- Render del personaje es una figura simple (sprites/Phaser en Fase 3).
- Para probar: servir por HTTP (`python3 -m http.server`) o GitHub Pages;
  no funciona con `file://` por los módulos ES y el service worker.

### Siguiente sesión (sugerido)
- Límites del mundo a la colonia + colisiones con geometría OSM (Fase 2).
- Selector de colonia (TJ/Rosarito) en el splash.

## Sesión 2 ✅ (completada)
Objetivo: Fase 2 — colisiones, límites y mini-misiones.
1. [x] Colisiones con la geometría real de OSM (edificios).
2. [x] Límite del mundo al radio de la colonia.
3. [x] Mini-misión: "visita N farmacias".
4. [x] Selector de colonia (TJ Centro / Rosarito Centro) en el inicio.

### Qué se construyó
- **`js/geo.js`:** utilidades geográficas — `distanciaMetros` (equirectangular),
  `puntoEnPoligono` (ray-casting), bbox y `circuloGeoJSON`.
- **`js/world.js`:** descarga edificios (`way[building]` con `out geom`) vía
  Overpass, los dibuja como relleno + borde en el mapa, dibuja el círculo de
  límite (línea punteada), y expone `hayColision(lat,lng)` y
  `dentroDeLimite(lat,lng)`.
- **`js/player.js`:** movimiento con colisión y límite, **deslizamiento por ejes**
  (resbala a lo largo de paredes); si el jugador nace dentro de un edificio,
  puede salir (no se queda atascado).
- **`js/poi.js`:** ahora guarda la lista de POIs (`getPOIs`), permite
  `marcarVisitado(id)` y `resaltarCategoria(amenity)`.
- **`js/mission.js`:** misión "visita N farmacias" por **proximidad real**
  (radio 22 m), HUD de progreso, objetivo ajustado al número real de farmacias
  mapeadas en la zona, aviso al completar.
- **`js/config.js`:** `zonas` (TJ Centro + Rosarito Centro), `seleccionarZona`,
  y config de `colision` y `mision`.
- **UI:** selector de colonia en el splash, HUD de misión, estilos de
  marcadores objetivo/visitado. `sw.js` v2 cachea los módulos nuevos.

### Validación
- `node --check` OK en todos los módulos (incl. geo/world/mission).
- Consulta de edificios a Overpass: 200 OK, 1200 edificios con geometría real
  en la Zona Centro de TJ.
- Pruebas de lógica de `geo.js` con polígono conocido: punto-en-polígono y
  distancia (0.001° lat ≈ 111.2 m) correctos.

### Notas / limitaciones conocidas
- Colisión punto a punto (el jugador es un punto); suficiente para top-down.
- Solo edificios `way[building]`; los multipolígonos (relaciones) se omiten.
- El jugador puede empezar sobre una calle; si naciera dentro de un edificio,
  el sistema le permite salir.

## Pendientes / próximas sesiones
- Colisión con un radio del jugador (no solo punto) para sentirse más sólido.
- Vehículos / velocidad variable (Fase 3) y migración a Phaser.
- Misiones encadenadas e informativas (recorridos por POIs).
- Cache offline de POIs y edificios por zona.

## Notas técnicas
- Sin bundler: HTML/CSS/JS vanilla + ES modules.
- MapLibre GL JS por CDN; teselas CARTO Voyager (OSM); POIs vía Overpass.
