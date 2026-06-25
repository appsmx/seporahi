# Proyecto "Calles Reales" — Reglas y contexto permanente

> Este archivo es la **memoria viva** del proyecto. Kiro debe leerlo al inicio de
> cada sesión, junto con `GAME_DESIGN.md` y `PROGRESO.md`.

## Qué es
Juego tipo **GTA en vista superior (top-down)** ambientado en **colonias reales
de Tijuana y Rosarito**. El mundo se construye con **mapas reales** para que,
además de ser jugable, **informe** sobre lugares reales (servicios, puntos de
interés, datos de la zona).

## Reglas clave (NO romper)
1. **Datos del mapa: SOLO OpenStreetMap** (vía Overpass API para POIs).
   - **NUNCA** usar Google Maps / Google Places (lo prohíben sus términos).
2. **Crédito obligatorio y siempre visible:** `© OpenStreetMap contributors`.
   - Si se usan teselas de un proveedor (p. ej. CARTO), añadir también su crédito.
3. **Plataforma: PWA** (web, instalable, offline donde se pueda).
4. **Render del mapa:** MapLibre GL JS (preferido) o Leaflet.
   - Capa de juego con sprites/Canvas. Más adelante posiblemente **Phaser**.

## Decisiones técnicas tomadas
- **Mapa base:** MapLibre GL JS (CDN) con teselas raster **CARTO Voyager**
  (derivadas de OSM, sin API key). Atribución: OSM + CARTO.
- **POIs:** Overpass API (`https://overpass-api.de/api/interpreter`).
- **Cámara:** top-down, sigue al jugador (el jugador queda fijo al centro de la
  pantalla y el mapa se mueve bajo él).
- **Controles:** teclado (WASD / flechas) + D-pad en pantalla para móvil.
- **Sin build paso a paso:** HTML/CSS/JS vanilla + ES modules. Se podrá migrar a
  bundler/Phaser después sin reescribir la lógica.

## Zona de arranque (Fase 1)
- **Colonia:** Zona Centro, Tijuana (Avenida Revolución).
- **Centro:** `lat 32.5325, lng -117.0382`.
- Motivo: zona icónica, peatonal y muy densa en POIs reales (ideal para el
  ángulo informativo).

## Convenciones de código
- Archivos JS en `js/`, estilos en `css/`, iconos en `icons/`.
- Configuración del mundo centralizada en `js/config.js`.
- Comentarios y textos de UI en español.

## Cómo actualizar la memoria
- Avances y estado → `PROGRESO.md`.
- Diseño y mecánicas → `GAME_DESIGN.md`.
- Reglas/decisiones permanentes → este archivo.
