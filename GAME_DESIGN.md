# GAME_DESIGN.md — "Calles Reales"

## Visión
Un GTA top-down jugado sobre **mapas reales** de colonias de Tijuana y Rosarito.
El jugador recorre calles que existen de verdad; al acercarse o tocar lugares
reales (POIs) aparece una **ficha informativa**. El objetivo doble: que sea
**divertido** y que **informe** sobre la zona (servicios, comercios, puntos de
interés, datos útiles).

## Pilares de diseño
1. **Mundo real primero.** La geometría del mundo = datos OSM reales.
2. **Aprender jugando.** Cada interacción con un POI deja información útil.
3. **Ligero y accesible.** PWA instalable, funciona en móvil, offline parcial.
4. **Respeto a licencias.** Solo OSM; crédito siempre visible.

## Cámara y mundo
- Vista **cenital (top-down)** estilo GTA 1/2.
- La cámara **sigue al jugador**: el avatar permanece centrado y el mapa se
  desplaza por debajo.
- Coordenadas del mundo = coordenadas geográficas reales (lat/lng).

## Personaje
- Avatar simple (sprite/figura) que se orienta según la dirección del
  movimiento.
- Movimiento continuo con teclado (WASD/flechas) o D-pad táctil.
- Fase 1: movimiento libre (sin colisiones todavía).

## Puntos de interés (POI)
- Origen: **Overpass API** (OpenStreetMap).
- Categorías iniciales: `amenity` (farmacia, banco, restaurante, cafetería, bar,
  hospital, escuela), `shop`, `tourism`.
- Cada POI se dibuja como marcador en su ubicación real.
- **Interacción:** tocar/clic en el marcador (o estar cerca) abre una **ficha**
  con: nombre, categoría, dirección si existe, horario, teléfono, web.

## Ficha informativa (POI)
Muestra los tags reales de OSM de forma legible:
- Nombre y tipo (traducido a español cuando se pueda).
- Dirección (`addr:street` + `addr:housenumber`).
- Horario (`opening_hours`), teléfono (`phone`/`contact:phone`), web (`website`).
- Enlace "Ver en OpenStreetMap".

## Notas / comentarios de la comunidad (Fase 3)
El jugador puede dejar **comentarios** (texto + foto opcional) en puntos que
elija o sobre un POI concreto, para que otros se informen.
- Se anclan a coordenadas reales y se muestran como marcadores (💬 / 📷).
- **Persistencia:** `localStorage` por colonia (viven en ESE dispositivo).
- **Compartir:** Exportar / Importar archivo JSON de notas (sin backend).
- **Limitación conocida:** el compartir automático entre usuarios requiere un
  backend (p. ej. Supabase/Firebase) o un repositorio de "notas comunitarias".
  Propuesto para una fase futura (ver PROGRESO.md).
- Fotos: se reescalan (máx. 900 px) y comprimen a JPEG para caber en storage.

## Roadmap por fases
- **Fase 1 (actual):** esqueleto PWA, mapa real de la zona, mover personaje,
  tocar POI y ver ficha. ✅ objetivo de esta sesión.
- **Fase 2 (completada ✅):** colisiones con edificios (geometría OSM), límite de
  la colonia, mini-misión ("visita N farmacias") y selector de colonia
  (TJ Centro / Rosarito Centro).
- **Fase 3 (completada ✅):** capa de juego con **Phaser** (sprites animados),
  **vehículos** que se pueden conducir, y **notas/comentarios de la comunidad**
  con foto opcional ancladas a puntos o POIs (guardado local + exportar/importar).
- **Fase 4:** modo historia / misiones informativas, NPCs, sonido.
- **Fase 5:** offline robusto (cache de tiles y POIs por zona), más colonias.

## Mecánicas futuras (ideas)
- Misiones de reparto entre POIs reales.
- "Datos de la zona" desbloqueables al explorar.
- Selector de colonia (TJ/Rosarito) al iniciar.

## Restricciones (ver steering)
- Solo OpenStreetMap. Nunca Google Maps.
- Crédito `© OpenStreetMap contributors` siempre visible.
- PWA instalable.
