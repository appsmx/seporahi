# PROGRESO.md — "Calles Reales"

> Bitácora del proyecto. Se actualiza al final de cada sesión.

## Estado general
- **Fase actual:** Fase 1 — esqueleto jugable sobre mapa real.
- **Zona de arranque:** Zona Centro, Tijuana (Av. Revolución) — `32.5325, -117.0382`.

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

## Pendientes / próximas sesiones
- Colisiones con la geometría OSM (Fase 2).
- Selector de colonia (TJ/Rosarito).
- Cache offline de teselas y POIs por zona.
- Migrar capa de juego a Phaser (Fase 3).

## Notas técnicas
- Sin bundler: HTML/CSS/JS vanilla + ES modules.
- MapLibre GL JS por CDN; teselas CARTO Voyager (OSM); POIs vía Overpass.
