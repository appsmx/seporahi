# Calles Reales 🎮🗺️

GTA top-down (vista superior) jugado sobre **mapas reales** de colonias de
**Tijuana y Rosarito**. Además de jugable, **informa** sobre lugares reales:
al tocar un punto de interés aparece su ficha con datos de OpenStreetMap.

> La memoria del proyecto vive en [`GAME_DESIGN.md`](GAME_DESIGN.md),
> [`PROGRESO.md`](PROGRESO.md) y [`.kiro/steering/proyecto.md`](.kiro/steering/proyecto.md).

## Fase 1 (actual)
- ✅ PWA instalable (manifest + service worker, offline parcial).
- ✅ Mapa real de la **Zona Centro de Tijuana (Av. Revolución)**.
- ✅ Personaje que se mueve por las calles (WASD/flechas o D-pad táctil).
- ✅ POIs reales desde OpenStreetMap; tócalos para ver su **ficha informativa**.

## Reglas del proyecto
- **Datos del mapa: solo OpenStreetMap** (Overpass API). Nunca Google Maps.
- Crédito obligatorio y visible: **© OpenStreetMap contributors**.
- Plataforma: **PWA**. Render: **MapLibre GL JS**.

## Cómo correrlo
Es una PWA estática (sin build). Necesita servirse por HTTP (el service worker
y los módulos ES no funcionan con `file://`).

```bash
# Opción 1: Python
python3 -m http.server 8080

# Opción 2: Node
npx serve .
```
Luego abre `http://localhost:8080` y pulsa **Jugar**.

También se puede publicar tal cual en **GitHub Pages** (carpeta raíz).

## Controles
- **Teclado:** W A S D o flechas para moverte. **F** o **Enter** para subir/bajar de un vehículo.
- **Táctil:** D-pad (abajo-izquierda). Botón **🚗** subir/bajar del coche; botón **📝** dejar una nota.
- **⊙** centra la cámara en el jugador.

## Funciones
- **Fase 1:** PWA + mapa real + personaje + fichas de POI (OSM).
- **Fase 2:** colisiones con edificios reales, límite de la colonia, mini-misión
  ("visita farmacias") y selector de colonia (TJ / Rosarito).
- **Fase 3:** capa de juego con **Phaser** (sprite animado), **vehículos**
  conducibles, y **comentarios de la comunidad** (texto + foto) anclados a
  puntos o POIs. Las notas se guardan en el dispositivo; usa **Exportar/Importar**
  para compartirlas (el compartir automático entre usuarios necesitaría backend).

## Estructura
```
index.html            # shell de la PWA
manifest.webmanifest  # metadatos PWA
sw.js                 # service worker (cache shell + teselas)
css/style.css
js/
  config.js           # zona, coordenadas, endpoints (memoria de config)
  map.js              # MapLibre + teselas OSM/CARTO
  player.js           # movimiento top-down, cámara que sigue
  poi.js              # Overpass + marcadores + ficha
  app.js              # orquestador
icons/                # iconos PWA (SVG)
```

## Créditos
Datos de mapa © OpenStreetMap contributors. Teselas © CARTO.
