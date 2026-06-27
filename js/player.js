// Jugador: posición geográfica real + movimiento estilo GTA top-down.
// El avatar queda fijo al centro de la pantalla y la cámara (mapa) lo sigue.
import { CONFIG } from "./config.js";
import { getMapa } from "./map.js";
import { hayColision, dentroDeLimite } from "./world.js";
import { vehiculoCercanoLibre } from "./vehicles.js";

const METROS_POR_GRADO_LAT = 111320;

export class Jugador {
  constructor() {
    this.lat = CONFIG.zona.centro.lat;
    this.lng = CONFIG.zona.centro.lng;
    this.heading = 0; // grados, 0 = norte
    this.moviendo = false;
    this.enVehiculo = false;
    this.vehiculo = null;
    this.onMensaje = null; // callback para avisos en pantalla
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

  _msg(t) {
    if (this.onMensaje) this.onMensaje(t);
  }

  // Sube al vehículo libre más cercano o baja del actual.
  alternarVehiculo() {
    if (this.enVehiculo) {
      const v = this.vehiculo;
      // Bajar: coloca al jugador en un lado libre del coche.
      const off = 0.00006; // ~6.7 m
      const opciones = [
        [this.lat + off, this.lng],
        [this.lat - off, this.lng],
        [this.lat, this.lng + off],
        [this.lat, this.lng - off],
      ];
      for (const [la, ln] of opciones) {
        if (dentroDeLimite(la, ln) && !hayColision(la, ln)) {
          this.lat = la;
          this.lng = ln;
          break;
        }
      }
      if (v) v.ocupado = false;
      this.enVehiculo = false;
      this.vehiculo = null;
      getMapa().setCenter([this.lng, this.lat]);
      this._msg("🚶 Bajaste del vehículo");
    } else {
      const v = vehiculoCercanoLibre(
        this.lat,
        this.lng,
        CONFIG.vehiculo.distanciaSubirM,
      );
      if (!v) {
        this._msg("No hay ningún vehículo cerca para subir");
        return;
      }
      this.lat = v.lat;
      this.lng = v.lng;
      v.ocupado = true;
      this.enVehiculo = true;
      this.vehiculo = v;
      getMapa().setCenter([this.lng, this.lat]);
      this._msg("🚗 ¡Conduciendo! (más rápido)");
    }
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

    this.moviendo = dx !== 0 || dy !== 0;

    if (this.moviendo) {
      // Normaliza diagonal para velocidad constante.
      const mag = Math.hypot(dx, dy);
      dx /= mag;
      dy /= mag;

      const vel = this.enVehiculo
        ? CONFIG.vehiculo.velocidadMs
        : CONFIG.jugador.velocidadMs;
      const distancia = vel * dt; // metros este frame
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
      if (this.el) this.el.style.transform = `rotate(${this.heading}deg)`;

      // Si va en coche, el vehículo se mueve con el jugador.
      if (this.enVehiculo && this.vehiculo) {
        this.vehiculo.lat = this.lat;
        this.vehiculo.lng = this.lng;
        this.vehiculo.heading = this.heading;
      }

      getMapa().setCenter([this.lng, this.lat]);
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
      // Subir/bajar del vehículo con F o Enter.
      if ((e.code === "KeyF" || e.code === "Enter") && !e.repeat) {
        e.preventDefault();
        this.alternarVehiculo();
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
