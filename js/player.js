// Jugador: posición geográfica real + movimiento estilo GTA top-down.
// El avatar queda fijo al centro de la pantalla y la cámara (mapa) lo sigue.
import { CONFIG } from "./config.js";
import { getMapa } from "./map.js";
import { hayColision, dentroDeLimite } from "./world.js";

const METROS_POR_GRADO_LAT = 111320;

export class Jugador {
  constructor() {
    this.lat = CONFIG.zona.centro.lat;
    this.lng = CONFIG.zona.centro.lng;
    this.velocidad = CONFIG.jugador.velocidadMs; // m/s
    this.heading = 0; // grados, 0 = norte
    this.input = { up: false, down: false, left: false, right: false };
    this.el = document.getElementById("player");
    this._ultimoT = 0;
    this._activo = false;
    this._raf = null;
  }

  iniciar() {
    this._activo = true;
    this._ultimoT = performance.now();
    this._registrarTeclado();
    this._registrarDpad();
    this._loop();
  }

  detener() {
    this._activo = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  posicion() {
    return { lat: this.lat, lng: this.lng };
  }

  _loop() {
    if (!this._activo) return;
    const ahora = performance.now();
    const dt = Math.min((ahora - this._ultimoT) / 1000, 0.1); // s (cap anti-saltos)
    this._ultimoT = ahora;

    let dx = 0; // este(+) / oeste(-)
    let dy = 0; // norte(+) / sur(-)
    if (this.input.up) dy += 1;
    if (this.input.down) dy -= 1;
    if (this.input.right) dx += 1;
    if (this.input.left) dx -= 1;

    if (dx !== 0 || dy !== 0) {
      // Normaliza diagonal para velocidad constante.
      const mag = Math.hypot(dx, dy);
      dx /= mag;
      dy /= mag;

      const distancia = this.velocidad * dt; // metros este frame
      const metrosNorte = dy * distancia;
      const metrosEste = dx * distancia;

      const dLat = metrosNorte / METROS_POR_GRADO_LAT;
      const dLng =
        metrosEste /
        (METROS_POR_GRADO_LAT * Math.cos((this.lat * Math.PI) / 180));

      // Si por accidente el jugador nació dentro de un edificio, permitimos que
      // salga (no le aplicamos colisión hasta que esté en zona libre).
      const atascado = hayColision(this.lat, this.lng);
      const permitido = (lat, lng) =>
        dentroDeLimite(lat, lng) && (atascado || !hayColision(lat, lng));

      // Movimiento por ejes: deslizar a lo largo de las paredes.
      const candLat = this.lat + dLat;
      const candLng = this.lng + dLng;
      if (permitido(candLat, this.lng)) this.lat = candLat;
      if (permitido(this.lat, candLng)) this.lng = candLng;

      // heading en pantalla: 0 = arriba (norte), gira en sentido horario.
      this.heading = (Math.atan2(dx, dy) * 180) / Math.PI;
      this.el.style.transform = `rotate(${this.heading}deg)`;

      const mapa = getMapa();
      mapa.setCenter([this.lng, this.lat]);
    }

    this._raf = requestAnimationFrame(() => this._loop());
  }

  _set(dir, val) {
    if (dir in this.input) this.input[dir] = val;
  }

  _registrarTeclado() {
    const mapa = {
      ArrowUp: "up",
      KeyW: "up",
      ArrowDown: "down",
      KeyS: "down",
      ArrowLeft: "left",
      KeyA: "left",
      ArrowRight: "right",
      KeyD: "right",
    };
    window.addEventListener("keydown", (e) => {
      const dir = mapa[e.code];
      if (dir) {
        e.preventDefault();
        this._set(dir, true);
      }
    });
    window.addEventListener("keyup", (e) => {
      const dir = mapa[e.code];
      if (dir) this._set(dir, false);
    });
  }

  _registrarDpad() {
    const dpad = document.getElementById("dpad");
    if (!dpad) return;
    dpad.querySelectorAll(".dpad-btn").forEach((btn) => {
      const dir = btn.dataset.dir;
      const press = (e) => {
        e.preventDefault();
        this._set(dir, true);
      };
      const release = (e) => {
        e.preventDefault();
        this._set(dir, false);
      };
      btn.addEventListener("pointerdown", press);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);
    });
  }
}
