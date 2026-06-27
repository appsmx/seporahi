// Capa de juego con Phaser (Fase 3): render del personaje (sprite animado) y
// de los vehículos sobre el mapa real. La simulación (posición, colisiones)
// vive en player.js; aquí SOLO dibujamos. Si Phaser no carga, se usa el
// avatar DOM de fases anteriores (degradación elegante).
import { getMapa } from "./map.js";
import { getVehiculos } from "./vehicles.js";

let juego = null;
let jugadorRef = null;

export function iniciarRenderer(jugador) {
  if (typeof window.Phaser === "undefined") return false;
  jugadorRef = jugador;
  juego = new window.Phaser.Game({
    type: window.Phaser.AUTO,
    parent: "phaser",
    transparent: true,
    scale: {
      mode: window.Phaser.Scale.RESIZE,
      width: "100%",
      height: "100%",
    },
    fps: { target: 60 },
    banner: false,
    scene: { create: crear, update: actualizar },
  });
  return true;
}

// ====== Generación procedural de sprites (sin assets binarios) ======
function texturaJugador(scene, clave, paso) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const cx = 22;
  // Cuerpo
  g.fillStyle(0xff4d4d, 1);
  g.lineStyle(3, 0xffffff, 1);
  g.fillCircle(cx, 24, 12);
  g.strokeCircle(cx, 24, 12);
  // Nariz (dirección, apunta hacia arriba = norte)
  g.fillStyle(0xffffff, 1);
  g.fillTriangle(cx, 4, cx - 7, 16, cx + 7, 16);
  // Pies (alternan para simular caminar)
  g.fillStyle(0x222222, 1);
  const d = paso === 0 ? 3 : -3;
  g.fillCircle(cx - 6, 34 + d, 3.2);
  g.fillCircle(cx + 6, 34 - d, 3.2);
  g.generateTexture(clave, 44, 44);
  g.destroy();
}

function texturaCoche(scene, clave, color) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  // Carrocería (apunta hacia arriba = norte)
  g.fillStyle(color, 1);
  g.lineStyle(2, 0x0b0d12, 1);
  g.fillRoundedRect(3, 2, 22, 44, 6);
  g.strokeRoundedRect(3, 2, 22, 44, 6);
  // Parabrisas
  g.fillStyle(0xbfe3ff, 1);
  g.fillRoundedRect(6, 7, 16, 9, 3);
  // Toldo
  g.fillStyle(0xffffff, 0.25);
  g.fillRoundedRect(6, 20, 16, 14, 3);
  g.generateTexture(clave, 28, 48);
  g.destroy();
}

function crear() {
  const scene = this;

  texturaJugador(scene, "jugador_a", 0);
  texturaJugador(scene, "jugador_b", 1);

  scene.anims.create({
    key: "caminar",
    frames: [{ key: "jugador_a" }, { key: "jugador_b" }],
    frameRate: 8,
    repeat: -1,
  });

  // Texturas de coche por vehículo (color propio).
  for (const v of getVehiculos()) {
    texturaCoche(scene, "coche_" + v.id, v.color);
  }

  scene.cocheSprites = new Map();
  scene.jugadorSprite = scene.add
    .sprite(scene.scale.width / 2, scene.scale.height / 2, "jugador_a")
    .setOrigin(0.5)
    .setDepth(10);
}

function actualizar() {
  const scene = this;
  const mapa = getMapa();
  if (!mapa || !jugadorRef) return;

  const cx = scene.scale.width / 2;
  const cy = scene.scale.height / 2;
  const enV = jugadorRef.enVehiculo;

  // Jugador (oculto cuando conduce: se ve el coche en su lugar).
  const js = scene.jugadorSprite;
  js.setVisible(!enV);
  js.setPosition(cx, cy);
  js.setRotation(window.Phaser.Math.DegToRad(jugadorRef.heading));
  if (!enV && jugadorRef.moviendo) {
    if (!js.anims.isPlaying) js.play("caminar");
  } else {
    js.stop();
    js.setTexture("jugador_a");
  }

  // Vehículos (proyectados desde lat/lng reales a pixeles de pantalla).
  for (const v of getVehiculos()) {
    let spr = scene.cocheSprites.get(v.id);
    if (!spr) {
      spr = scene.add.sprite(0, 0, "coche_" + v.id).setOrigin(0.5).setDepth(8);
      scene.cocheSprites.set(v.id, spr);
    }
    const p = mapa.project([v.lng, v.lat]);
    spr.setPosition(p.x, p.y);
    spr.setRotation(window.Phaser.Math.DegToRad(v.heading));
  }
}
