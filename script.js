/**
 * FUEL RUSH — Phase 2 & 3: Animated Main Menu & Car Selection Garage
 *
 * Modular Architecture:
 *  - CONFIG & CAR_ROSTER: Theme constants & 4 unique racing cars
 *  - CanvasManager: High-DPI responsive canvas sizing
 *  - SoundEngine: Lightweight Web Audio API arcade SFX
 *  - NeonRoadScene: 60fps perspective neon highway (Main Menu)
 *  - GarageScene: 60fps animated neon garage & turntable (Car Selection)
 *  - HeroCarRenderer: Parameterized supercar renderer with 4 distinct body styles
 *  - FuelRushApp: Screen transitions, car switching animation & localStorage persistence
 */

"use strict";

const STORAGE_KEY_CAR = "fuelRush_selectedCar";
const STORAGE_KEY_UNLOCKED = "fuelRush_highestUnlockedLevel";
const STORAGE_KEY_LEVEL = "fuelRush_selectedLevel";

const CONFIG = Object.freeze({
  canvasId: "game-canvas",
  resolutionLabelId: "canvas-resolution",
  dprLabelId: "canvas-dpr",
  fpsLabelId: "fps-readout",
  maxDpr: 2,
  colors: {
    skyTop: "#04060c",
    skyMid: "#0b1124",
    skyHorizon: "#1a1333",
    asphaltTop: "#070a14",
    asphaltBottom: "#0e1528",
    cyan: "#00f0ff",
    amber: "#ffb800",
    crimson: "#ff2a55",
    orange: "#ff6a00",
    violet: "#b84dff",
    emerald: "#00e676",
  },
});

const CAR_ROSTER = Object.freeze([
  {
    id: "apex-vortex",
    name: "APEX VORTEX",
    carClass: "AERO GT",
    tagline: "Balanced twin-turbo street interceptor with active carbon aero.",
    style: "gt-wing",
    stats: { speed: 84, accel: 82, handling: 88, nitro: 80 },
    colors: {
      bodyTop: "#233b6e",
      bodyMid: "#111b36",
      bodyDark: "#060a14",
      accent: "#00f0ff",
      glow: "rgba(0, 240, 255, 0.52)",
      stripeA: "#ffb800",
      stripeB: "#ff6a00",
      taillight: "#ff2a55",
      exhaust: "#00f0ff",
    },
  },
  {
    id: "solar-fury",
    name: "SOLAR FURY",
    carClass: "HYPER MUSCLE",
    tagline: "Supercharged V8 straight-line monster built for blistering top speed.",
    style: "muscle-twin",
    stats: { speed: 96, accel: 76, handling: 72, nitro: 88 },
    colors: {
      bodyTop: "#7a2314",
      bodyMid: "#360d0a",
      bodyDark: "#120405",
      accent: "#ffb800",
      glow: "rgba(255, 184, 0, 0.55)",
      stripeA: "#ffffff",
      stripeB: "#ffb800",
      taillight: "#ff4d00",
      exhaust: "#ffb800",
    },
  },
  {
    id: "phantom-zero",
    name: "PHANTOM ZERO",
    carClass: "PROTOTYPE",
    tagline: "Featherweight carbon-fiber chassis with razor-sharp cornering.",
    style: "hyper-fin",
    stats: { speed: 82, accel: 88, handling: 96, nitro: 78 },
    colors: {
      bodyTop: "#44226e",
      bodyMid: "#1b0e33",
      bodyDark: "#090514",
      accent: "#b84dff",
      glow: "rgba(184, 77, 255, 0.55)",
      stripeA: "#00f0ff",
      stripeB: "#b84dff",
      taillight: "#ff2ad4",
      exhaust: "#b84dff",
    },
  },
  {
    id: "emerald-viper",
    name: "EMERALD VIPER",
    carClass: "NITRO SPEC",
    tagline: "High-revving street tuner tuned for explosive launches & boost.",
    style: "cyber-wedge",
    stats: { speed: 86, accel: 94, handling: 82, nitro: 95 },
    colors: {
      bodyTop: "#0e5e40",
      bodyMid: "#072b20",
      bodyDark: "#03110d",
      accent: "#00e676",
      glow: "rgba(0, 230, 118, 0.52)",
      stripeA: "#00e676",
      stripeB: "#b9ff3b",
      taillight: "#ff2a55",
      exhaust: "#00e676",
    },
  },
]);

const WORLD_DATA = Object.freeze([
  {
    id: "neon-metropolis",
    number: 1,
    name: "NEON METROPOLIS",
    theme: "metropolis",
    accent: "#00f0ff",
    glow: "rgba(0, 240, 255, 0.48)",
    levels: [
      { id: 1, name: "FIRST DRIVE", difficulty: "ROOKIE", distance: "1.6 KM" },
      { id: 2, name: "TRAFFIC RUSH", difficulty: "PRO", distance: "2.4 KM" },
      { id: 3, name: "SPLIT ROADS", difficulty: "PRO", distance: "3.2 KM" },
      { id: 4, name: "RAIN STORM", difficulty: "ELITE", distance: "3.6 KM" },
      { id: 5, name: "DESERT DASH", difficulty: "BOSS", distance: "4.2 KM" },
    ],
  },
  {
    id: "solar-canyon",
    number: 2,
    name: "SOLAR CANYON",
    theme: "canyon",
    accent: "#ffb800",
    glow: "rgba(255, 184, 0, 0.52)",
    levels: [
      { id: 6, name: "NIGHT CHASE", difficulty: "PRO", distance: "3.0 KM" },
      { id: 7, name: "MOUNTAIN CLIMB", difficulty: "ELITE", distance: "3.4 KM" },
      { id: 8, name: "FOREST RUN", difficulty: "ELITE", distance: "3.8 KM" },
      { id: 9, name: "BRIDGE BREAKER", difficulty: "ELITE", distance: "4.2 KM" },
      { id: 10, name: "SNOW DRIFT", difficulty: "BOSS", distance: "4.8 KM" },
    ],
  },
  {
    id: "glacier-circuit",
    number: 3,
    name: "GLACIER CIRCUIT",
    theme: "glacier",
    accent: "#66e3ff",
    glow: "rgba(102, 227, 255, 0.52)",
    levels: [
      { id: 11, name: "VOLCANO RUN", difficulty: "ELITE", distance: "3.6 KM" },
      { id: 12, name: "NEON HIGHWAY", difficulty: "ELITE", distance: "4.0 KM" },
      { id: 13, name: "COASTAL ESCAPE", difficulty: "EXPERT", distance: "4.4 KM" },
      { id: 14, name: "FACTORY ZONE", difficulty: "EXPERT", distance: "4.8 KM" },
      { id: 15, name: "THUNDER ROAD", difficulty: "BOSS", distance: "5.4 KM" },
    ],
  },
  {
    id: "volcanic-apex",
    number: 4,
    name: "VOLCANIC APEX",
    theme: "volcanic",
    accent: "#ff2a55",
    glow: "rgba(255, 42, 85, 0.54)",
    levels: [
      { id: 16, name: "CYBER CITY", difficulty: "EXPERT", distance: "4.2 KM" },
      { id: 17, name: "SKYWAY", difficulty: "EXPERT", distance: "4.6 KM" },
      { id: 18, name: "COLLAPSE ZONE", difficulty: "EXPERT", distance: "5.0 KM" },
      { id: 19, name: "FINAL COUNTDOWN", difficulty: "BOSS", distance: "5.6 KM" },
      { id: 20, name: "ULTIMATE FUEL RUSH", difficulty: "BOSS", distance: "6.5 KM" },
    ],
  },
]);

/**
 * Manages the HTML5 canvas element, responsive full-screen sizing,
 * and crisp devicePixelRatio (DPR) scaling.
 */
class CanvasManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas element #${canvasId} not found.`);
    }
    this.ctx = this.canvas.getContext("2d");
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }
}

/**
 * Synthesizes subtle arcade UI hover, click, switch, and ignition sounds
 * using the Web Audio API without external audio assets.
 */
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.musicEnabled = true;
    this.ctx = null;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer) return;
    const bassNotes = [110, 110, 130.81, 146.83, 110, 164.81, 146.83, 130.81];
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.#ensureContext(true);
      if (!ctx || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const freq = bassNotes[this.musicStep % bassNotes.length];
      this.musicStep++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }, 220);
  }

  stopMusic() {
    clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  setMusicEnabled(flag) {
    this.musicEnabled = flag;
    if (flag) this.startMusic();
    else this.stopMusic();
  }

  #ensureContext(allowMusic = false) {
    if (!allowMusic && !this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playHover() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.045);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playClick() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playSwitch() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.09);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playIgnition() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.34);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playBump() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playCrash() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.24);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playFuelPickup(isBonus = false) {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isBonus ? [587, 880, 1174] : [523, 784];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, start + 0.08);
      gain.gain.setValueAtTime(0.065, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    });
  }

  playNitro() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.28);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playVictory() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  playGameOver() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [330, 261.63, 196];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  playThunder() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(72, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.65);
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  playSplash() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }
}

/**
 * Renders the animated synthwave/arcade night sky, distant city skyline,
 * perspective neon road, and moving roadside light poles & speed streaks.
 */
class NeonRoadScene {
  constructor() {
    this.scrollOffset = 0;
    this.stars = this.#createStars(65);
    this.buildings = this.#createSkyline(34);
    this.speedStreaks = this.#createSpeedStreaks(26);
  }

  #createStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random() * 0.46,
        size: 0.7 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
      });
    }
    return stars;
  }

  #createSkyline(count) {
    const buildings = [];
    for (let i = 0; i < count; i++) {
      const widthFrac = 1 / count;
      buildings.push({
        xFrac: i * widthFrac,
        wFrac: widthFrac * (0.78 + Math.random() * 0.35),
        h: 16 + Math.random() * 68,
        accent: Math.random() > 0.5 ? "cyan" : "amber",
        litRows: Math.floor(2 + Math.random() * 4),
      });
    }
    return buildings;
  }

  #createSpeedStreaks(count) {
    const streaks = [];
    for (let i = 0; i < count; i++) {
      streaks.push({
        side: i % 2 === 0 ? -1 : 1,
        spread: 1.12 + Math.random() * 0.85,
        z: Math.random(),
        speed: 0.45 + Math.random() * 0.65,
        color: i % 3 === 0 ? CONFIG.colors.amber : i % 2 === 0 ? CONFIG.colors.crimson : CONFIG.colors.cyan,
        len: 0.04 + Math.random() * 0.08,
      });
    }
    return streaks;
  }

  update(dt, speedMultiplier) {
    this.scrollOffset = (this.scrollOffset + dt * 0.9 * speedMultiplier) % 1;

    for (const s of this.speedStreaks) {
      s.z += dt * s.speed * speedMultiplier;
      if (s.z > 1.08) {
        s.z = 0.02 + Math.random() * 0.05;
        s.spread = 1.12 + Math.random() * 0.85;
      }
    }
  }

  render(ctx, width, height, time, glowEnabled) {
    const horizonY = height * 0.49;
    const centerX = width * 0.5;
    const topHalfW = Math.min(width * 0.055, 58);
    const bottomHalfW = Math.min(width * 0.44, 520);

    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, CONFIG.colors.skyTop);
    skyGrad.addColorStop(0.65, CONFIG.colors.skyMid);
    skyGrad.addColorStop(1, CONFIG.colors.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY + 2);

    // 2. Twinkling Stars
    for (const star of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
      ctx.fillStyle = `rgba(210, 235, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(star.x * width, star.y * height, star.size, star.size);
    }

    // 3. Horizon Arcade Sun / Glow
    const sunRadius = Math.min(width, height) * 0.14;
    const sunGrad = ctx.createLinearGradient(0, horizonY - sunRadius * 1.4, 0, horizonY);
    sunGrad.addColorStop(0, "rgba(255, 184, 0, 0.34)");
    sunGrad.addColorStop(0.6, "rgba(255, 42, 85, 0.22)");
    sunGrad.addColorStop(1, "rgba(255, 42, 85, 0)");

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, horizonY - sunRadius * 0.18, sunRadius, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = sunGrad;
    ctx.fill();
    ctx.restore();

    // 4. Distant Neon City Skyline
    this.#drawSkyline(ctx, width, horizonY);

    // 5. Horizon Atmospheric Bloom
    const horizonBloom = ctx.createRadialGradient(
      centerX,
      horizonY,
      8,
      centerX,
      horizonY,
      Math.max(width, height) * 0.52
    );
    horizonBloom.addColorStop(0, glowEnabled ? "rgba(0, 240, 255, 0.2)" : "rgba(0, 240, 255, 0.1)");
    horizonBloom.addColorStop(0.45, "rgba(255, 42, 85, 0.08)");
    horizonBloom.addColorStop(1, "transparent");
    ctx.fillStyle = horizonBloom;
    ctx.fillRect(0, 0, width, height);

    // 6. Ground & Road Asphalt
    ctx.fillStyle = "#04060d";
    ctx.fillRect(0, horizonY, width, height - horizonY);

    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    roadGrad.addColorStop(0, CONFIG.colors.asphaltTop);
    roadGrad.addColorStop(1, CONFIG.colors.asphaltBottom);

    ctx.beginPath();
    ctx.moveTo(centerX - topHalfW, horizonY);
    ctx.lineTo(centerX + topHalfW, horizonY);
    ctx.lineTo(centerX + bottomHalfW, height);
    ctx.lineTo(centerX - bottomHalfW, height);
    ctx.closePath();
    ctx.fillStyle = roadGrad;
    ctx.fill();

    // 7. Perspective Moving Grid Ribs & Lane Dashes
    this.#drawRoadMarkings(ctx, width, height, horizonY, centerX, topHalfW, bottomHalfW, glowEnabled);

    // 8. Left & Right Neon Shoulders + Moving Light Pylons
    this.#drawShouldersAndLights(ctx, width, height, horizonY, centerX, topHalfW, bottomHalfW, glowEnabled);

    // 9. Passing Roadside Speed Light Streaks
    this.#drawSpeedStreaks(ctx, width, height, horizonY, centerX, topHalfW, bottomHalfW, glowEnabled);
  }

  #drawSkyline(ctx, width, horizonY) {
    ctx.save();
    for (const b of this.buildings) {
      const bx = b.xFrac * width;
      const bw = b.wFrac * width + 1;
      const bh = b.h * (width < 600 ? 0.65 : 1);
      const by = horizonY - bh;

      ctx.fillStyle = "#070b18";
      ctx.fillRect(bx, by, bw, bh);

      ctx.fillStyle =
        b.accent === "cyan" ? "rgba(0, 240, 255, 0.25)" : "rgba(255, 184, 0, 0.22)";
      ctx.fillRect(bx, by, bw, 1.5);

      for (let r = 1; r <= b.litRows; r++) {
        const wy = by + r * 9;
        if (wy < horizonY - 4) {
          ctx.fillRect(bx + bw * 0.25, wy, Math.max(2, bw * 0.2), 2);
          ctx.fillRect(bx + bw * 0.6, wy, Math.max(2, bw * 0.2), 2);
        }
      }
    }
    ctx.restore();
  }

  #project(z, horizonY, height, centerX, topHalfW, bottomHalfW) {
    const p = Math.pow(z, 1.85);
    const y = horizonY + p * (height - horizonY);
    const halfW = topHalfW + p * (bottomHalfW - topHalfW);
    return { y, halfW, p };
  }

  #drawRoadMarkings(ctx, width, height, horizonY, centerX, topHalfW, bottomHalfW, glowEnabled) {
    ctx.save();

    const ribCount = 12;
    for (let i = 0; i < ribCount; i++) {
      const z = ((i / ribCount) + this.scrollOffset) % 1;
      if (z < 0.03) continue;
      const { y, halfW, p } = this.#project(z, horizonY, height, centerX, topHalfW, bottomHalfW);
      ctx.strokeStyle = `rgba(0, 240, 255, ${(0.04 + p * 0.14).toFixed(3)})`;
      ctx.lineWidth = 1 + p * 1.2;
      ctx.beginPath();
      ctx.moveTo(centerX - halfW, y);
      ctx.lineTo(centerX + halfW, y);
      ctx.stroke();
    }

    const dashCount = 10;
    for (let i = 0; i < dashCount; i++) {
      const z0 = ((i / dashCount) + this.scrollOffset) % 1;
      const z1 = Math.min(1, z0 + 0.048);
      if (z0 < 0.03 || z1 <= z0) continue;

      const p0 = this.#project(z0, horizonY, height, centerX, topHalfW, bottomHalfW);
      const p1 = this.#project(z1, horizonY, height, centerX, topHalfW, bottomHalfW);

      ctx.strokeStyle = glowEnabled
        ? `rgba(255, 184, 0, ${(0.25 + p0.p * 0.65).toFixed(2)})`
        : "rgba(255, 184, 0, 0.5)";
      ctx.lineWidth = 1.5 + p0.p * 4.2;
      ctx.beginPath();
      ctx.moveTo(centerX, p0.y);
      ctx.lineTo(centerX, p1.y);
      ctx.stroke();

      const laneFrac = 0.48;
      ctx.strokeStyle = `rgba(0, 240, 255, ${(0.12 + p0.p * 0.32).toFixed(2)})`;
      ctx.lineWidth = 1 + p0.p * 2.2;
      ctx.beginPath();
      ctx.moveTo(centerX - p0.halfW * laneFrac, p0.y);
      ctx.lineTo(centerX - p1.halfW * laneFrac, p1.y);
      ctx.moveTo(centerX + p0.halfW * laneFrac, p0.y);
      ctx.lineTo(centerX + p1.halfW * laneFrac, p1.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  #drawShouldersAndLights(ctx, width, height, horizonY, centerX, topHalfW, bottomHalfW, glowEnabled) {
    ctx.save();

    if (glowEnabled) {
      ctx.shadowBlur = 16;
    }

    ctx.strokeStyle = CONFIG.colors.crimson;
    ctx.shadowColor = CONFIG.colors.crimson;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - topHalfW, horizonY);
    ctx.lineTo(centerX - bottomHalfW, height);
    ctx.stroke();

    ctx.strokeStyle = CONFIG.colors.cyan;
    ctx.shadowColor = CONFIG.colors.cyan;
    ctx.beginPath();
    ctx.moveTo(centerX + topHalfW, horizonY);
    ctx.lineTo(centerX + bottomHalfW, height);
    ctx.stroke();

    const poleCount = 7;
    ctx.shadowBlur = glowEnabled ? 18 : 0;

    for (let i = 0; i < poleCount; i++) {
      const z = ((i / poleCount) + this.scrollOffset) % 1;
      if (z < 0.04) continue;
      const { y, halfW, p } = this.#project(z, horizonY, height, centerX, topHalfW, bottomHalfW);
      const poleH = (18 + p * 115) * (height < 600 ? 0.75 : 1);
      const offsetOut = 10 + p * 26;
      const orbR = 2 + p * 5.5;

      const lx = centerX - halfW - offsetOut;
      ctx.strokeStyle = `rgba(255, 42, 85, ${(0.25 + p * 0.65).toFixed(2)})`;
      ctx.shadowColor = CONFIG.colors.crimson;
      ctx.lineWidth = 1.2 + p * 2.5;
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y - poleH);
      ctx.stroke();

      ctx.fillStyle = "#ffd1dc";
      ctx.beginPath();
      ctx.arc(lx, y - poleH, orbR, 0, Math.PI * 2);
      ctx.fill();

      const rx = centerX + halfW + offsetOut;
      ctx.strokeStyle = `rgba(0, 240, 255, ${(0.25 + p * 0.65).toFixed(2)})`;
      ctx.shadowColor = CONFIG.colors.cyan;
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.lineTo(rx, y - poleH);
      ctx.stroke();

      ctx.fillStyle = "#d4fcff";
      ctx.beginPath();
      ctx.arc(rx, y - poleH, orbR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  #drawSpeedStreaks(ctx, width, height, horizonY, centerX, topHalfW, bottomHalfW, glowEnabled) {
    ctx.save();
    for (const s of this.speedStreaks) {
      const z0 = Math.max(0.02, s.z - s.len);
      const z1 = Math.min(1.05, s.z);
      const p0 = this.#project(z0, horizonY, height, centerX, topHalfW, bottomHalfW);
      const p1 = this.#project(z1, horizonY, height, centerX, topHalfW, bottomHalfW);

      const x0 = centerX + s.side * p0.halfW * s.spread;
      const x1 = centerX + s.side * p1.halfW * s.spread;

      ctx.strokeStyle = s.color;
      ctx.globalAlpha = Math.min(0.85, p1.p * 0.9);
      ctx.lineWidth = 1 + p1.p * 2.6;
      if (glowEnabled) {
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(x0, p0.y);
      ctx.lineTo(x1, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Renders the Phase 3 animated neon garage background:
 * architectural bay, overhead volumetric spotlight, holographic grid floor,
 * rotating neon turntable ring, laser scanner sweep, and floating sparks.
 */
class GarageScene {
  constructor() {
    this.sparks = this.#createSparks(32);
  }

  #createSparks(count) {
    const sparks = [];
    for (let i = 0; i < count; i++) {
      sparks.push({
        x: Math.random(),
        y: Math.random(),
        vy: -(0.02 + Math.random() * 0.05),
        vx: (Math.random() - 0.5) * 0.015,
        size: 1 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return sparks;
  }

  update(dt) {
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y < 0.05) {
        s.y = 0.95;
        s.x = Math.random();
      }
    }
  }

  render(ctx, width, height, time, car, glowEnabled) {
    const accent = car.colors.accent;
    const centerX = width * 0.5;
    const floorY = height * 0.56;
    const platformY = height * 0.58;

    // 1. Deep Garage Bay Backdrop
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    wallGrad.addColorStop(0, "#04060d");
    wallGrad.addColorStop(0.6, "#0b1224");
    wallGrad.addColorStop(1, "#121b33");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, floorY + 2);

    // 2. Architectural Garage Wall Panels & Neon Ceiling Light Strips
    this.#drawGarageArchitecture(ctx, width, height, floorY, centerX, accent, glowEnabled);

    // 3. Garage Floor & Perspective Holographic Grid
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
    floorGrad.addColorStop(0, "#070b16");
    floorGrad.addColorStop(1, "#03050a");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, width, height - floorY);

    this.#drawFloorGrid(ctx, width, height, floorY, centerX, accent);

    // 4. Volumetric Overhead Spotlight Cone
    const coneGrad = ctx.createRadialGradient(centerX, platformY, 10, centerX, platformY, Math.min(width, height) * 0.45);
    coneGrad.addColorStop(0, glowEnabled ? `${accent}33` : `${accent}1a`);
    coneGrad.addColorStop(0.55, "rgba(0, 240, 255, 0.05)");
    coneGrad.addColorStop(1, "transparent");
    ctx.fillStyle = coneGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, 0, 0, platformY);
    beamGrad.addColorStop(0, `${accent}24`);
    beamGrad.addColorStop(1, "transparent");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(centerX - width * 0.08, 0);
    ctx.lineTo(centerX + width * 0.08, 0);
    ctx.lineTo(centerX + Math.min(width * 0.34, 340), platformY + 40);
    ctx.lineTo(centerX - Math.min(width * 0.34, 340), platformY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Rotating Neon Turntable Ring
    this.#drawTurntable(ctx, width, height, platformY, centerX, time, accent, glowEnabled);

    // 6. Animated Laser Scanner Sweep
    const scanProgress = (time * 0.38) % 1;
    const scanY = floorY * 0.35 + scanProgress * (height * 0.45);
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.22 * Math.sin(scanProgress * Math.PI);
    ctx.lineWidth = 1.5;
    if (glowEnabled) {
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.moveTo(width * 0.14, scanY);
    ctx.lineTo(width * 0.86, scanY);
    ctx.stroke();
    ctx.restore();

    // 7. Ambient Floating Garage Sparks
    ctx.save();
    for (const s of this.sparks) {
      const alpha = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(time * 2.5 + s.phase));
      ctx.fillStyle = accent;
      ctx.globalAlpha = alpha;
      ctx.fillRect(s.x * width, s.y * height, s.size, s.size);
    }
    ctx.restore();
  }

  #drawGarageArchitecture(ctx, width, height, floorY, centerX, accent, glowEnabled) {
    ctx.save();
    // Side bay pillars
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 2;
    const pillars = [0.15, 0.3, 0.7, 0.85];
    for (const px of pillars) {
      ctx.beginPath();
      ctx.moveTo(width * px, 0);
      ctx.lineTo(width * px, floorY);
      ctx.stroke();
    }

    // Glowing overhead light bars
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    if (glowEnabled) {
      ctx.shadowColor = accent;
      ctx.shadowBlur = 16;
    }
    for (const offset of [-0.14, 0, 0.14]) {
      const bx = centerX + width * offset;
      ctx.beginPath();
      ctx.moveTo(bx - 28, height * 0.11);
      ctx.lineTo(bx + 28, height * 0.11);
      ctx.stroke();
    }

    // Horizon bay trim line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();
    ctx.restore();
  }

  #drawFloorGrid(ctx, width, height, floorY, centerX, accent) {
    ctx.save();
    ctx.strokeStyle = `${accent}1e`;
    ctx.lineWidth = 1;

    // Perspective radial lines
    const rays = 14;
    for (let i = -rays; i <= rays; i++) {
      ctx.beginPath();
      ctx.moveTo(centerX + i * 24, floorY);
      ctx.lineTo(centerX + i * 110, height);
      ctx.stroke();
    }

    // Horizontal perspective grid lines
    const rows = 7;
    for (let r = 1; r <= rows; r++) {
      const p = Math.pow(r / rows, 1.7);
      const y = floorY + p * (height - floorY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  #drawTurntable(ctx, width, height, platformY, centerX, time, accent, glowEnabled) {
    ctx.save();
    const rx = Math.min(width * 0.32, 270);
    const ry = rx * 0.24;

    // Outer turntable base
    ctx.fillStyle = "rgba(8, 13, 26, 0.92)";
    ctx.beginPath();
    ctx.ellipse(centerX, platformY + 12, rx * 1.06, ry * 1.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing outer neon ring
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    if (glowEnabled) {
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.ellipse(centerX, platformY + 10, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating dashed inner ring
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -time * 48;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(centerX, platformY + 10, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Renders any car from CAR_ROSTER with smooth idle suspension bounce,
 * distinct body/wing/stripe styling, headlights, underglow & exhaust particles.
 */
class HeroCarRenderer {
  constructor() {
    this.particles = [];
  }

  update(dt) {
    if (Math.random() < dt * 26) {
      const side = Math.random() > 0.5 ? 1 : -1;
      this.particles.push({
        xOffset: side * (0.24 + Math.random() * 0.04),
        yOffset: 0,
        vx: side * (4 + Math.random() * 10),
        vy: 35 + Math.random() * 45,
        life: 1,
        decay: 1.5 + Math.random() * 1.1,
        size: 1.6 + Math.random() * 2.4,
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.xOffset += p.vx * dt * 0.002;
      p.yOffset += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx, width, height, time, glowEnabled, car, options = {}) {
    const {
      xOffset = 0,
      alpha = 1,
      baseYFrac = height < 640 ? 0.85 : 0.82,
      scaleBoost = 1,
      showParticles = true,
    } = options;

    if (alpha <= 0.01) return;

    const carCenterX = width * 0.5 + xOffset;
    const baseY = height * baseYFrac;
    const scale = Math.min(width / 820, height / 620, 1.32) * scaleBoost;
    const carScale = Math.max(0.56, scale);

    const bounceY = Math.sin(time * 2.7) * 2.4 * carScale;
    const engineVib = Math.sin(time * 32) * 0.35 * carScale;
    const idleRoll = Math.sin(time * 1.35) * 0.009;
    const glowPulse = 0.72 + 0.28 * Math.sin(time * 3.4);

    const carW = 190 * carScale;
    const carH = 88 * carScale;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(carCenterX, baseY + bounceY + engineVib);
    ctx.rotate(idleRoll);

    this.#drawHeadlights(ctx, carW, carH, glowPulse, car);
    this.#drawUnderglow(ctx, carW, carH, glowPulse, glowEnabled, car);
    if (showParticles) {
      this.#drawParticles(ctx, carW, carH, glowEnabled, car);
    }
    this.#drawTires(ctx, carW, carH, car);
    this.#drawChassis(ctx, carW, carH, car);
    this.#drawCockpit(ctx, carW, carH, car);
    this.#drawSpoiler(ctx, carW, carH, glowEnabled, car);
    this.#drawTaillightsAndExhaust(ctx, carW, carH, glowPulse, glowEnabled, car);

    ctx.restore();
  }

  #drawHeadlights(ctx, carW, carH, pulse, car) {
    ctx.save();
    const beamLen = carH * 2.6;
    const leftX = -carW * 0.34;
    const rightX = carW * 0.34;

    for (const bx of [leftX, rightX]) {
      const grad = ctx.createLinearGradient(bx, -carH * 0.35, bx, -beamLen);
      grad.addColorStop(0, `${car.colors.accent}38`);
      grad.addColorStop(1, "rgba(0, 240, 255, 0)");

      ctx.fillStyle = grad;
      ctx.globalAlpha *= 0.65 + 0.35 * pulse;
      ctx.beginPath();
      ctx.moveTo(bx - carW * 0.05, -carH * 0.35);
      ctx.lineTo(bx + carW * 0.05, -carH * 0.35);
      ctx.lineTo(bx + carW * 0.24, -beamLen);
      ctx.lineTo(bx - carW * 0.24, -beamLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  #drawUnderglow(ctx, carW, carH, pulse, glowEnabled, car) {
    ctx.save();
    if (glowEnabled) {
      const underGrad = ctx.createRadialGradient(0, carH * 0.25, carW * 0.08, 0, carH * 0.25, carW * 0.68);
      underGrad.addColorStop(0, car.colors.glow);
      underGrad.addColorStop(0.55, `${car.colors.stripeA}28`);
      underGrad.addColorStop(1, "transparent");

      ctx.globalAlpha *= 0.7 + 0.3 * pulse;
      ctx.fillStyle = underGrad;
      ctx.beginPath();
      ctx.ellipse(0, carH * 0.28, carW * 0.68, carH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
    ctx.beginPath();
    ctx.ellipse(0, carH * 0.24, carW * 0.5, carH * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  #drawParticles(ctx, carW, carH, glowEnabled, car) {
    ctx.save();
    for (const p of this.particles) {
      const px = p.xOffset * carW;
      const py = carH * 0.16 + p.yOffset;
      ctx.globalAlpha = Math.max(0, p.life * 0.85);
      ctx.fillStyle = p.life > 0.5 ? car.colors.exhaust : car.colors.taillight;
      if (glowEnabled) {
        ctx.shadowColor = car.colors.exhaust;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  #drawTires(ctx, carW, carH, car) {
    ctx.save();
    const tireW = carW * 0.14;
    const tireH = carH * 0.34;
    const tireY = carH * 0.02;

    for (const side of [-1, 1]) {
      const tx = side * carW * 0.41 - tireW * 0.5;
      ctx.fillStyle = "#07090f";
      this.#roundRect(ctx, tx, tireY, tireW, tireH, 4);
      ctx.fill();

      ctx.strokeStyle = `${car.colors.accent}44`;
      ctx.lineWidth = 1;
      ctx.strokeRect(tx + 2, tireY + 4, tireW - 4, tireH - 8);
    }
    ctx.restore();
  }

  #drawChassis(ctx, carW, carH, car) {
    ctx.save();
    const bodyGrad = ctx.createLinearGradient(0, -carH * 0.55, 0, carH * 0.25);
    bodyGrad.addColorStop(0, car.colors.bodyTop);
    bodyGrad.addColorStop(0.45, car.colors.bodyMid);
    bodyGrad.addColorStop(1, car.colors.bodyDark);

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    if (car.style === "cyber-wedge") {
      ctx.moveTo(-carW * 0.32, -carH * 0.32);
      ctx.lineTo(-carW * 0.49, -carH * 0.02);
      ctx.lineTo(-carW * 0.44, carH * 0.2);
      ctx.lineTo(carW * 0.44, carH * 0.2);
      ctx.lineTo(carW * 0.49, -carH * 0.02);
      ctx.lineTo(carW * 0.32, -carH * 0.32);
    } else {
      ctx.moveTo(-carW * 0.36, -carH * 0.28);
      ctx.lineTo(-carW * 0.47, -carH * 0.04);
      ctx.lineTo(-carW * 0.45, carH * 0.18);
      ctx.lineTo(-carW * 0.32, carH * 0.24);
      ctx.lineTo(carW * 0.32, carH * 0.24);
      ctx.lineTo(carW * 0.45, carH * 0.18);
      ctx.lineTo(carW * 0.47, -carH * 0.04);
      ctx.lineTo(carW * 0.36, -carH * 0.28);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `${car.colors.accent}70`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Distinct racing stripe patterns per car style
    const stripeGrad = ctx.createLinearGradient(0, -carH * 0.3, 0, carH * 0.15);
    stripeGrad.addColorStop(0, car.colors.stripeA);
    stripeGrad.addColorStop(1, car.colors.stripeB);
    ctx.fillStyle = stripeGrad;

    if (car.style === "muscle-twin") {
      for (const s of [-1, 1]) {
        ctx.fillRect(s * carW * 0.075 - carW * 0.03, -carH * 0.28, carW * 0.055, carH * 0.42);
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(-carW * 0.055, -carH * 0.28);
      ctx.lineTo(carW * 0.055, -carH * 0.28);
      ctx.lineTo(carW * 0.08, carH * 0.16);
      ctx.lineTo(-carW * 0.08, carH * 0.16);
      ctx.closePath();
      ctx.fill();
    }

    // Rear diffuser
    ctx.fillStyle = "#05070c";
    ctx.beginPath();
    ctx.moveTo(-carW * 0.26, carH * 0.13);
    ctx.lineTo(carW * 0.26, carH * 0.13);
    ctx.lineTo(carW * 0.22, carH * 0.25);
    ctx.lineTo(-carW * 0.22, carH * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  #drawCockpit(ctx, carW, carH, car) {
    ctx.save();
    const glassGrad = ctx.createLinearGradient(0, -carH * 0.56, 0, -carH * 0.14);
    glassGrad.addColorStop(0, "#10213f");
    glassGrad.addColorStop(0.5, "#060d1c");
    glassGrad.addColorStop(1, "#0a172e");

    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(-carW * 0.22, -carH * 0.52);
    ctx.lineTo(carW * 0.22, -carH * 0.52);
    ctx.lineTo(carW * 0.32, -carH * 0.2);
    ctx.lineTo(-carW * 0.32, -carH * 0.2);
    ctx.closePath();
    ctx.fill();

    // Prototype dorsal fin for Phantom Zero
    if (car.style === "hyper-fin") {
      ctx.fillStyle = car.colors.accent;
      ctx.fillRect(-carW * 0.015, -carH * 0.56, carW * 0.03, carH * 0.24);
    }

    ctx.fillStyle = "rgba(180, 245, 255, 0.18)";
    ctx.beginPath();
    ctx.moveTo(-carW * 0.14, -carH * 0.5);
    ctx.lineTo(-carW * 0.04, -carH * 0.5);
    ctx.lineTo(-carW * 0.14, -carH * 0.22);
    ctx.lineTo(-carW * 0.22, -carH * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  #drawSpoiler(ctx, carW, carH, glowEnabled, car) {
    ctx.save();
    if (car.style === "muscle-twin") {
      // Low-profile lip spoiler
      ctx.fillStyle = "#0d111d";
      ctx.fillRect(-carW * 0.4, -carH * 0.25, carW * 0.8, carH * 0.07);
      ctx.strokeStyle = car.colors.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-carW * 0.4, -carH * 0.25);
      ctx.lineTo(carW * 0.4, -carH * 0.25);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.fillStyle = "#090e1a";
    ctx.fillRect(-carW * 0.24, -carH * 0.36, carW * 0.045, carH * 0.16);
    ctx.fillRect(carW * 0.195, -carH * 0.36, carW * 0.045, carH * 0.16);

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(-carW * 0.45, -carH * 0.4);
    ctx.lineTo(carW * 0.45, -carH * 0.4);
    ctx.lineTo(carW * 0.42, -carH * 0.31);
    ctx.lineTo(-carW * 0.42, -carH * 0.31);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = car.colors.accent;
    ctx.lineWidth = 1.6;
    if (glowEnabled) {
      ctx.shadowColor = car.colors.accent;
      ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.moveTo(-carW * 0.44, -carH * 0.39);
    ctx.lineTo(carW * 0.44, -carH * 0.39);
    ctx.stroke();
    ctx.restore();
  }

  #drawTaillightsAndExhaust(ctx, carW, carH, pulse, glowEnabled, car) {
    ctx.save();
    if (glowEnabled) {
      ctx.shadowColor = car.colors.taillight;
      ctx.shadowBlur = 18 * pulse;
    }

    ctx.fillStyle = car.colors.taillight;
    for (const side of [-1, 1]) {
      const lx = side === -1 ? -carW * 0.42 : carW * 0.21;
      this.#roundRect(ctx, lx, -carH * 0.03, carW * 0.21, carH * 0.095, 3);
      ctx.fill();

      ctx.fillStyle = "#ffe5ec";
      this.#roundRect(ctx, lx + carW * 0.025, -carH * 0.005, carW * 0.16, carH * 0.035, 2);
      ctx.fill();
      ctx.fillStyle = car.colors.taillight;
    }

    ctx.shadowColor = car.colors.exhaust;
    ctx.shadowBlur = glowEnabled ? 14 * pulse : 0;
    for (const side of [-1, 1]) {
      const ex = side * carW * 0.25;
      const ey = carH * 0.17;
      ctx.fillStyle = "#161d2e";
      ctx.beginPath();
      ctx.arc(ex, ey, carW * 0.034, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = car.colors.exhaust;
      ctx.beginPath();
      ctx.arc(ex, ey, carW * 0.021, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  #roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

/**
 * Renders 4 unique animated canvas backgrounds for the World & Level Selection screen.
 */
class WorldBackgroundRenderer {
  constructor() {
    this.particles = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.04 + Math.random() * 0.12,
      size: 1.2 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  update(dt, theme) {
    const dirY = theme === "glacier" ? 1 : -1;
    for (const p of this.particles) {
      p.y += dirY * p.speed * dt;
      if (p.y < 0) p.y = 1;
      if (p.y > 1) p.y = 0;
    }
  }

  render(ctx, width, height, time, world, glowEnabled) {
    const horizonY = height * 0.54;
    const { theme, accent } = world;

    // 1. Sky Gradient per World
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    if (theme === "metropolis") {
      skyGrad.addColorStop(0, "#04060e");
      skyGrad.addColorStop(1, "#0d1b38");
    } else if (theme === "canyon") {
      skyGrad.addColorStop(0, "#14070e");
      skyGrad.addColorStop(0.6, "#3a1216");
      skyGrad.addColorStop(1, "#6b290f");
    } else if (theme === "glacier") {
      skyGrad.addColorStop(0, "#040b18");
      skyGrad.addColorStop(0.65, "#0a223b");
      skyGrad.addColorStop(1, "#123b57");
    } else {
      skyGrad.addColorStop(0, "#0a0306");
      skyGrad.addColorStop(0.6, "#26070d");
      skyGrad.addColorStop(1, "#520d15");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY + 2);

    // 2. Theme-Specific Sky & Horizon Features
    if (theme === "metropolis") {
      this.#drawMetropolisSky(ctx, width, horizonY, time, accent, glowEnabled);
    } else if (theme === "canyon") {
      this.#drawCanyonSky(ctx, width, horizonY, time, accent);
    } else if (theme === "glacier") {
      this.#drawGlacierSky(ctx, width, horizonY, time, accent, glowEnabled);
    } else {
      this.#drawVolcanicSky(ctx, width, horizonY, time, accent, glowEnabled);
    }

    // 3. Perspective Ground Grid
    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    groundGrad.addColorStop(0, "#070a14");
    groundGrad.addColorStop(1, "#03050a");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    ctx.save();
    ctx.strokeStyle = `${accent}24`;
    ctx.lineWidth = 1;
    const centerX = width * 0.5;
    for (let i = -12; i <= 12; i++) {
      ctx.beginPath();
      ctx.moveTo(centerX + i * 26, horizonY);
      ctx.lineTo(centerX + i * 125, height);
      ctx.stroke();
    }
    const scroll = (time * 0.45) % 1;
    for (let r = 0; r < 8; r++) {
      const p = Math.pow(((r + scroll) / 8), 1.8);
      const y = horizonY + p * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Atmospheric Particles (Snow / Embers / Sparks)
    ctx.save();
    for (const p of this.particles) {
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2.5 + p.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme === "glacier" ? "#e0f7ff" : accent;
      ctx.fillRect(p.x * width, p.y * height, p.size, p.size);
    }
    ctx.restore();
  }

  #drawMetropolisSky(ctx, width, horizonY, time, accent, glowEnabled) {
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const bx = (i / 24) * width;
      const bw = width / 24 + 1;
      const bh = 30 + ((i * 37) % 85);
      ctx.fillStyle = "#060b18";
      ctx.fillRect(bx, horizonY - bh, bw, bh);
      ctx.fillStyle = `${accent}33`;
      ctx.fillRect(bx, horizonY - bh, bw, 2);
    }
    if (glowEnabled) {
      ctx.strokeStyle = `${accent}2a`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const lx = ((i * 0.27 + time * 0.04) % 1) * width;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, horizonY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  #drawCanyonSky(ctx, width, horizonY, time, accent) {
    ctx.save();
    const sunR = Math.min(width, horizonY) * 0.28;
    const sunGrad = ctx.createRadialGradient(width * 0.5, horizonY - sunR * 0.2, 8, width * 0.5, horizonY - sunR * 0.2, sunR);
    sunGrad.addColorStop(0, "#ffe28a");
    sunGrad.addColorStop(0.5, "rgba(255, 136, 0, 0.45)");
    sunGrad.addColorStop(1, "transparent");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(width * 0.5, horizonY - sunR * 0.2, sunR, Math.PI, 0);
    ctx.fill();

    // Mesa silhouettes
    ctx.fillStyle = "#1a090c";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width * 0.12, horizonY - 68);
    ctx.lineTo(width * 0.26, horizonY - 68);
    ctx.lineTo(width * 0.34, horizonY - 22);
    ctx.lineTo(width * 0.65, horizonY - 26);
    ctx.lineTo(width * 0.74, horizonY - 78);
    ctx.lineTo(width * 0.88, horizonY - 78);
    ctx.lineTo(width, horizonY - 18);
    ctx.lineTo(width, horizonY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  #drawGlacierSky(ctx, width, horizonY, time, accent, glowEnabled) {
    ctx.save();
    // Shimmering Aurora Ribbons
    for (let band = 0; band < 2; band++) {
      ctx.beginPath();
      const baseY = horizonY * (0.28 + band * 0.16);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= width; x += 32) {
        const y = baseY + Math.sin(x * 0.008 + time * (0.8 + band * 0.3)) * 22;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band === 0 ? "rgba(0, 230, 180, 0.28)" : `${accent}36`;
      ctx.lineWidth = 18;
      if (glowEnabled) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = 22;
      }
      ctx.stroke();
    }

    // Jagged ice peaks
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#08192b";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    const peaks = [0.12, 0.28, 0.44, 0.62, 0.78, 0.92];
    peaks.forEach((px, idx) => {
      const h = idx % 2 === 0 ? 78 : 52;
      ctx.lineTo(width * px, horizonY - h);
      ctx.lineTo(width * (px + 0.09), horizonY - 16);
    });
    ctx.lineTo(width, horizonY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  #drawVolcanicSky(ctx, width, horizonY, time, accent, glowEnabled) {
    ctx.save();
    const glow = ctx.createRadialGradient(width * 0.5, horizonY, 10, width * 0.5, horizonY, width * 0.45);
    glow.addColorStop(0, "rgba(255, 68, 0, 0.36)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, horizonY);

    // Volcano caldera silhouette
    ctx.fillStyle = "#120407";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width * 0.22, horizonY - 40);
    ctx.lineTo(width * 0.39, horizonY - 96);
    ctx.lineTo(width * 0.46, horizonY - 82);
    ctx.lineTo(width * 0.54, horizonY - 82);
    ctx.lineTo(width * 0.61, horizonY - 96);
    ctx.lineTo(width * 0.8, horizonY - 36);
    ctx.lineTo(width, horizonY);
    ctx.closePath();
    ctx.fill();

    // Glowing magma rim
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    if (glowEnabled) {
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14 + Math.sin(time * 3) * 4;
    }
    ctx.beginPath();
    ctx.moveTo(width * 0.44, horizonY - 84);
    ctx.lineTo(width * 0.56, horizonY - 84);
    ctx.stroke();
    ctx.restore();
  }
}

const TRAFFIC_ARCHETYPES = Object.freeze([
  { kind: "sedan", w: 40, h: 76, speed: 195, body: "#2c4875", accent: "#7cc6ff" },
  { kind: "muscle", w: 42, h: 80, speed: 245, body: "#8c3b19", accent: "#ffb800" },
  { kind: "truck", w: 48, h: 102, speed: 145, body: "#323b4d", accent: "#ff6a00" },
  { kind: "coupe", w: 38, h: 72, speed: 275, body: "#5b247a", accent: "#e07aff" },
  { kind: "barrier", w: 48, h: 22, speed: 0, body: "#1f1218", accent: "#ff2a55" },
  { kind: "rock", w: 44, h: 38, speed: 0, body: "#6e3b24", accent: "#ffb800" },
  { kind: "crack", w: 54, h: 34, speed: 0, body: "#0d090c", accent: "#ffb800" },
  { kind: "snowbank", w: 52, h: 32, speed: 0, body: "#e8f6ff", accent: "#66e3ff" },
  { kind: "machinery", w: 60, h: 34, speed: 0, body: "#2a323d", accent: "#ffb800" },
  { kind: "laser", w: 68, h: 16, speed: 0, body: "#140818", accent: "#ff2a55" },
  { kind: "movingBarrier", w: 58, h: 24, speed: 0, body: "#261a14", accent: "#d4a853" },
  { kind: "roadblock", w: 84, h: 26, speed: 0, body: "#1d222b", accent: "#d9485f" },
]);

const LEVEL_CONFIGS = Object.freeze({
  1:  { widthFrac: 0.34, maxHalfW: 245, lanes: [-0.65, 0, 0.65],                pool: [0, 2],                 maxActive: 3, spawnMin: 1.7,  spawnRand: 0.6,  speedMult: 0.85, fuelPattern: "center",      timeLimit: 60,  challenge: "GENTLE COUNTRYSIDE" },
  2:  { widthFrac: 0.34, maxHalfW: 245, lanes: [-0.72, -0.24, 0.24, 0.72],    pool: [0, 1, 2, 3],           maxActive: 5, spawnMin: 0.85, spawnRand: 0.45, speedMult: 1.0,  fuelPattern: "alternating", timeLimit: 75,  challenge: "MULTI-LANE RUSH" },
  3:  { widthFrac: 0.33, maxHalfW: 238, lanes: [-0.70, -0.22, 0.22, 0.70],    pool: [0, 1, 4, 11],          maxActive: 4, spawnMin: 1.05, spawnRand: 0.5,  speedMult: 1.0,  fuelPattern: "edges",       timeLimit: 90,  challenge: "SPLIT DECISIONS" },
  4:  { widthFrac: 0.34, maxHalfW: 245, lanes: [-0.72, -0.24, 0.24, 0.72],    pool: [0, 2, 4, 11],          maxActive: 4, spawnMin: 1.0,  spawnRand: 0.5,  speedMult: 0.95, fuelPattern: "zigzag",      timeLimit: 100, challenge: "WET HYDROPLANE" },
  5:  { widthFrac: 0.25, maxHalfW: 182, lanes: [-0.58, 0, 0.58],                pool: [1, 5, 10, 10, 11],     maxActive: 5, spawnMin: 0.78, spawnRand: 0.38, speedMult: 1.12, fuelPattern: "slalom",      timeLimit: 120, challenge: "NARROW CANYON • LOW FUEL" },
  6:  { widthFrac: 0.34, maxHalfW: 245, lanes: [-0.72, -0.24, 0.24, 0.72],    pool: [1, 3, 3, 10],          maxActive: 5, spawnMin: 0.78, spawnRand: 0.4,  speedMult: 1.25, fuelPattern: "leftBias",    timeLimit: 135, challenge: "NIGHT INTERCEPTORS" },
  7:  { widthFrac: 0.25, maxHalfW: 178, lanes: [-0.58, 0, 0.58],                pool: [0, 2, 5],              maxActive: 3, spawnMin: 1.15, spawnRand: 0.55, speedMult: 0.9,  fuelPattern: "edges",       timeLimit: 150, challenge: "NARROW SWITCHBACKS" },
  8:  { widthFrac: 0.31, maxHalfW: 222, lanes: [-0.66, 0, 0.66],                pool: [0, 1, 4, 5],           maxActive: 4, spawnMin: 1.0,  spawnRand: 0.5,  speedMult: 1.0,  fuelPattern: "rightBias",   timeLimit: 155, challenge: "FOREST CURVES" },
  9:  { widthFrac: 0.31, maxHalfW: 225, lanes: [-0.70, -0.22, 0.22, 0.70],    pool: [0, 1, 6, 6, 10],       maxActive: 5, spawnMin: 0.9,  spawnRand: 0.45, speedMult: 1.05, fuelPattern: "zigzag",      timeLimit: 160, challenge: "MOVING BRIDGE DECKS" },
  10: { widthFrac: 0.30, maxHalfW: 218, lanes: [-0.70, -0.22, 0.22, 0.70],    pool: [0, 2, 3, 7, 10, 11],   maxActive: 6, spawnMin: 0.62, spawnRand: 0.34, speedMult: 1.15, fuelPattern: "edges",       timeLimit: 165, challenge: "HEAVY TRAFFIC • ICE DRIFT" },
  11: { widthFrac: 0.32, maxHalfW: 230, lanes: [-0.70, -0.24, 0.24, 0.70],    pool: [1, 3, 5, 5, 10],       maxActive: 5, spawnMin: 0.85, spawnRand: 0.45, speedMult: 1.1,  fuelPattern: "slalom",      timeLimit: 160, challenge: "VOLCANIC BOULDERS" },
  12: { widthFrac: 0.34, maxHalfW: 245, lanes: [-0.74, -0.25, 0.25, 0.74],    pool: [1, 3, 3, 9, 10],       maxActive: 5, spawnMin: 0.75, spawnRand: 0.4,  speedMult: 1.3,  fuelPattern: "inner",       timeLimit: 165, challenge: "HYPER SPEEDWAY" },
  13: { widthFrac: 0.24, maxHalfW: 174, lanes: [-0.55, 0, 0.55],                pool: [0, 1, 5, 11],          maxActive: 3, spawnMin: 1.05, spawnRand: 0.5,  speedMult: 1.02, fuelPattern: "edges",       timeLimit: 170, challenge: "NARROW COASTAL CLIFF" },
  14: { widthFrac: 0.32, maxHalfW: 232, lanes: [-0.70, -0.22, 0.22, 0.70],    pool: [2, 4, 8, 8, 11],       maxActive: 5, spawnMin: 0.84, spawnRand: 0.44, speedMult: 0.95, fuelPattern: "alternating", timeLimit: 175, challenge: "FACTORY MACHINERY" },
  15: { widthFrac: 0.29, maxHalfW: 214, lanes: [-0.68, -0.22, 0.22, 0.68],    pool: [1, 3, 8, 8, 9, 10, 11],maxActive: 6, spawnMin: 0.60, spawnRand: 0.32, speedMult: 1.24, fuelPattern: "slalom",      timeLimit: 185, challenge: "MACHINERY • STORM HAZARDS" },
  16: { widthFrac: 0.32, maxHalfW: 232, lanes: [-0.72, -0.24, 0.24, 0.72],    pool: [1, 3, 9, 9, 10],       maxActive: 5, spawnMin: 0.78, spawnRand: 0.4,  speedMult: 1.18, fuelPattern: "slalom",      timeLimit: 180, challenge: "CYBER LASER GATES" },
  17: { widthFrac: 0.24, maxHalfW: 176, lanes: [-0.56, 0, 0.56],                pool: [0, 3, 9, 10],          maxActive: 4, spawnMin: 0.92, spawnRand: 0.45, speedMult: 1.12, fuelPattern: "center",      timeLimit: 185, challenge: "NARROW SKYWAY" },
  18: { widthFrac: 0.28, maxHalfW: 205, lanes: [-0.64, 0, 0.64],                pool: [1, 5, 6, 8, 11],       maxActive: 5, spawnMin: 0.82, spawnRand: 0.42, speedMult: 1.08, fuelPattern: "leftBias",    timeLimit: 190, challenge: "CRUMBLING PATHS" },
  19: { widthFrac: 0.31, maxHalfW: 224, lanes: [-0.70, -0.23, 0.23, 0.70],    pool: [3, 8, 9, 10, 11],      maxActive: 5, spawnMin: 0.74, spawnRand: 0.38, speedMult: 1.22, fuelPattern: "rightBias",   timeLimit: 200, challenge: "MULTI-HAZARD RUN" },
  20: { widthFrac: 0.31, maxHalfW: 226, lanes: [-0.72, -0.24, 0.24, 0.72],    pool: [1, 3, 8, 9, 10, 11],   maxActive: 6, spawnMin: 0.56, spawnRand: 0.30, speedMult: 1.32, fuelPattern: "slalom",      timeLimit: 210, challenge: "ULTIMATE GAUNTLET • LOW FUEL" },
});

const EXTREME_LEVEL_THEMES = Object.freeze({
  11: {
    bg: "#1f0605",
    band: "#380b07",
    road: "#1d1212",
    curb: "#ff4500",
    effects: "volcano",
    pool: [1, 3, 5, 5],
    shortcutFuel: 34,
    shortcutPts: 480,
    finishLabel: "VOLCANO ESCAPE",
  },
  12: {
    bg: "#050414",
    band: "#0c0929",
    road: "#0e1326",
    curb: "#00f0ff",
    effects: "neon",
    speedBonus: 130,
    pool: [1, 3, 3, 4],
    shortcutFuel: 30,
    shortcutPts: 450,
    finishLabel: "HYPER FINISH",
  },
  13: {
    bg: "#0a4b63",
    band: "#0e6480",
    road: "#242c36",
    curb: "#ffe082",
    effects: "coastal",
    narrow: true,
    curved: true,
    pool: [0, 1, 5],
    shortcutFuel: 32,
    shortcutPts: 460,
    finishLabel: "COASTAL FINISH",
  },
  14: {
    bg: "#12151c",
    band: "#1c212b",
    road: "#1b2029",
    curb: "#ffb800",
    effects: "factory",
    pool: [2, 4, 8, 8],
    shortcutFuel: 32,
    shortcutPts: 500,
    finishLabel: "FACTORY EXIT",
  },
  15: {
    bg: "#040812",
    band: "#081224",
    road: "#101829",
    curb: "#66e3ff",
    effects: "thunder",
    curved: true,
    pool: [1, 3, 8, 9, 10, 11],
    shortcutFuel: 38,
    shortcutPts: 600,
    finishLabel: "STORM CONQUERED",
  },
  16: {
    bg: "#050312",
    band: "#0d0826",
    road: "#0c1021",
    curb: "#ff2aa5",
    effects: "cyber",
    speedBonus: 110,
    pool: [1, 3, 9, 9],
    shortcutFuel: 34,
    shortcutPts: 520,
    finishLabel: "CYBER BREACH",
  },
  17: {
    bg: "#0b2442",
    band: "#143861",
    road: "#1d2d44",
    curb: "#ffe082",
    effects: "skyway",
    narrow: true,
    pool: [0, 3, 4, 9],
    shortcutFuel: 36,
    shortcutPts: 540,
    finishLabel: "SKYWAY SUMMIT",
  },
  18: {
    bg: "#12090c",
    band: "#211116",
    road: "#1a171c",
    curb: "#ff6a00",
    effects: "collapse",
    curved: true,
    pool: [1, 5, 6, 6, 8],
    shortcutFuel: 36,
    shortcutPts: 560,
    finishLabel: "COLLAPSE SURVIVED",
  },
  19: {
    bg: "#0e040c",
    band: "#1f0818",
    road: "#120d1a",
    curb: "#ff2a55",
    effects: "countdown",
    speedBonus: 140,
    pool: [3, 5, 8, 9],
    shortcutFuel: 38,
    shortcutPts: 580,
    finishLabel: "COUNTDOWN ZERO",
  },
  20: {
    bg: "#070414",
    band: "#14092e",
    road: "#0e1226",
    curb: "#d4a853",
    effects: "ultimate",
    curved: true,
    speedBonus: 180,
    pool: [1, 3, 8, 9, 10, 11],
    shortcutFuel: 45,
    shortcutPts: 700,
    finishLabel: "GRAND FINALE",
  },
});

/**
 * Phase 5-9: Core 2D Top-Down Racing Environment.
 * Features detailed scrolling road, smooth player car physics, animated roadside scenery,
 * fuel collection, and fair dynamic traffic & road obstacles.
 */
class RacingScene {
  constructor(soundEngine) {
    this.sound = soundEngine;
    this.car = CAR_ROSTER[0];
    this.world = WORLD_DATA[0];
    this.level = WORLD_DATA[0].levels[0];

    this.player = {
      x: 0, // Lateral offset from road center (px)
      vx: 0,
      angle: 0,
      slipAngle: 0,
      driftIntensity: 0,
      steerInput: 0,
      speed: 260, // Forward px/sec
      distancePx: 0,
      fuel: 80,
      nitro: 100,
      nitroActive: false,
      nitroIntensity: 0,
      score: 0,
      lives: 3,
      invulnTimer: 0,
      width: 44,
      height: 82,
    };

    this.raceTime = 0;
    this.timeRemaining = 60;
    this.paused = false;
    this.gameOver = false;
    this.onGameOver = null;

    this.camera = {
      x: 0,
      y: 0,
      leadY: 0,
      shake: 0,
    };

    this.input = {
      left: false,
      right: false,
      up: false,
      down: false,
      reverse: false,
      drift: false,
      wheelSteer: 0,
    };

    this.scenery = [];
    this.sparks = [];
    this.exhaust = [];
    this.skidMarks = [];
    this.driftSmoke = [];
    this.nitroTrails = [];
    this.fuelCans = [];
    this.traffic = [];
    this.puddles = [];
    this.waterSplashes = [];
    this.dustTrails = [];
    this.iceParticles = [];
    this.fallingRocks = [];
    this.rockSpawnTimer = 1.6;
    this.fallingRocks = [];
    this.rockSpawnTimer = 1.6;
    this.clouds = Array.from({ length: 8 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 45 + Math.random() * 55,
      speed: 0.015 + Math.random() * 0.02,
      alpha: 0.14 + Math.random() * 0.14,
    }));
    this.forestLeaves = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 3.5 + Math.random() * 3.5,
      speedY: 0.12 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.45 ? "#ffb800" : Math.random() > 0.5 ? "#ff7043" : "#66bb6a",
    }));
    this.bridgeDebris = Array.from({ length: 30 }, () => ({
      x: (Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 220),
      y: Math.random() * 900,
      vy: 140 + Math.random() * 120,
      size: 2.5 + Math.random() * 3.5,
      alpha: 0.35 + Math.random() * 0.45,
    }));
    this.iceParticles = [];
    this.snowflakes = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 2.6,
      speedY: 0.14 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45,
    }));
    this.dustTrails = [];
    this.sandParticles = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 1.5 + Math.random() * 2.5,
      speed: 0.45 + Math.random() * 0.5,
      alpha: 0.25 + Math.random() * 0.45,
    }));
    this.raindrops = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 16 + Math.random() * 20,
      speed: 1.1 + Math.random() * 0.65,
    }));
    this.pickupBursts = [];
    this.pickupRings = [];
    this.floatingPopups = [];
    this.windLines = [];
    this.bumpCooldown = 0;
    this.fuelSpawnTimer = 0;
    this.fuelSpawnCount = 0;
    this.lastTrafficLane = null;
    this.trafficSpawnTimer = 0.8;
    this.puddleSpawnTimer = 1.4;
    this.lightningAlpha = 0;
    this.lightningTimer = 4.2;
    this.refuelFlash = 0;
    this.targetDistancePx = 5120;
    this.finished = false;
    this.onFinish = null;

    this.sideRoute = {
      active: false,
      side: 1,
      startDist: 1800,
      forkLen: 380,
      straightLen: 1850,
      mergeLen: 420,
      width: 132,
      entered: false,
      cleared: false,
      damagedInShortcut: false,
      nextRouteDist: 1800,
    };

    this.#initScenery();
    this.#initWindLines();
  }

  reset(car, world, level) {
    this.car = car || CAR_ROSTER[0];
    this.world = world || WORLD_DATA[0];
    this.level = level || WORLD_DATA[0].levels[0];
    this.targetDistancePx = (parseFloat(this.level.distance) || 2.0) * 3200;
    this.finished = false;
    this.paused = false;
    this.gameOver = false;
    const cfg = LEVEL_CONFIGS[this.level.id] || LEVEL_CONFIGS[1];
    this.timeRemaining = cfg.timeLimit || 60;

    this.player.x = 0;
    this.player.vx = 0;
    this.player.angle = 0;
    this.player.slipAngle = 0;
    this.player.driftIntensity = 0;
    this.player.speed = 240;
    this.player.distancePx = 0;
    this.player.fuel = this.level.id === 20 ? 50 : this.level.id === 5 ? 60 : 80;
    this.player.nitro = 100;
    this.player.nitroActive = false;
    this.player.nitroIntensity = 0;
    this.player.score = 0;
    this.player.lives = 3;
    this.player.invulnTimer = 0;
    this.raceTime = 0;

    this.camera.x = 0;
    this.camera.y = 0;
    this.camera.leadY = 0;
    this.camera.shake = 0;

    this.sparks = [];
    this.exhaust = [];
    this.skidMarks = [];
    this.driftSmoke = [];
    this.nitroTrails = [];
    this.fuelCans = [];
    this.traffic = [];
    this.puddles = [];
    this.waterSplashes = [];
    this.dustTrails = [];
    this.iceParticles = [];
    this.fallingRocks = [];
    this.rockSpawnTimer = 1.6;
    this.fallingRocks = [];
    this.rockSpawnTimer = 1.6;
    this.clouds = Array.from({ length: 8 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 45 + Math.random() * 55,
      speed: 0.015 + Math.random() * 0.02,
      alpha: 0.14 + Math.random() * 0.14,
    }));
    this.forestLeaves = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 3.5 + Math.random() * 3.5,
      speedY: 0.12 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.45 ? "#ffb800" : Math.random() > 0.5 ? "#ff7043" : "#66bb6a",
    }));
    this.bridgeDebris = Array.from({ length: 30 }, () => ({
      x: (Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 220),
      y: Math.random() * 900,
      vy: 140 + Math.random() * 120,
      size: 2.5 + Math.random() * 3.5,
      alpha: 0.35 + Math.random() * 0.45,
    }));
    this.iceParticles = [];
    this.snowflakes = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 2.6,
      speedY: 0.14 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45,
    }));
    this.dustTrails = [];
    this.sandParticles = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 1.5 + Math.random() * 2.5,
      speed: 0.45 + Math.random() * 0.5,
      alpha: 0.25 + Math.random() * 0.45,
    }));
    this.pickupBursts = [];
    this.pickupRings = [];
    this.floatingPopups = [];
    this.bumpCooldown = 0;
    this.fuelSpawnTimer = 0.4;
    this.fuelSpawnCount = 0;
    this.lastTrafficLane = null;
    this.trafficSpawnTimer = 0.9;
    this.puddleSpawnTimer = 1.3;
    this.lightningAlpha = 0;
    this.lightningTimer = 3.5;
    this.refuelFlash = 0;
    this.sideRoute.active = false;
    this.sideRoute.entered = false;
    this.sideRoute.cleared = false;
    this.sideRoute.damagedInShortcut = false;
    const isLevel1 = this.level.id === 1;
    const isLevel2 = this.level.id === 2;
    const isLevel3 = this.level.id === 3;
    const isLevel20 = this.level.id === 20;
    const isDangerousShortcut = this.level.id === 10 || this.level.id === 15 || isLevel20;
    this.sideRoute.width = isLevel1 ? 146 : isLevel20 ? 108 : isDangerousShortcut ? 112 : isLevel3 ? 136 : 132;
    this.sideRoute.straightLen = isLevel1 ? 1450 : isLevel3 ? 1750 : isLevel20 ? 1650 : 1850;
    this.sideRoute.startDist = isLevel1 ? 1400 : isLevel2 ? 1250 : isLevel3 ? 950 : isLevel20 ? 850 : 1800;
    this.sideRoute.nextRouteDist = this.sideRoute.startDist;
    this.clearInput();
    this.#initScenery();
  }

  clearInput() {
    this.input.left = false;
    this.input.right = false;
    this.input.up = false;
    this.input.down = false;
    this.input.reverse = false;
    this.input.drift = false;
    this.input.wheelSteer = 0;
    const wheelEl = document.getElementById("touch-wheel");
    if (wheelEl) {
      wheelEl.classList?.remove("is-dragging");
      wheelEl.setAttribute?.("aria-valuenow", "0");
      const ring = wheelEl.querySelector?.(".virtual-wheel__ring");
      if (ring) ring.style.transform = "rotate(0deg)";
    }
  }

  activateNitro() {
    if (this.paused || this.gameOver || this.finished) return;
    if (this.player.nitroActive || this.player.nitro < 18) return;
    this.player.nitroActive = true;
    this.sound.playNitro();
    this.camera.shake = Math.max(this.camera.shake, 5.5);
    this.floatingPopups.push({
      x: this.player.x,
      y: -54,
      text: "NITRO BOOST!",
      color: "#00f0ff",
      life: 1,
    });
  }

  #initScenery() {
    this.scenery = [];
    for (let i = 0; i < 28; i++) {
      this.scenery.push({
        side: i % 2 === 0 ? -1 : 1,
        laneOffset: 48 + Math.random() * 190,
        yOffset: i * 95 + Math.random() * 40,
        kind: i % 3,
        scale: 0.8 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  #initWindLines() {
    this.windLines = Array.from({ length: 22 }, () => ({
      x: (Math.random() - 0.5) * 1200,
      y: Math.random() * 1000,
      len: 28 + Math.random() * 55,
      alpha: 0.12 + Math.random() * 0.25,
    }));
  }

  update(dt, width, height) {
    if (this.paused || this.gameOver) return;
    const roadHalfW = this.#getRoadHalfWidth(width);

    // 0. Nitro Boost & Recharge System
    if (this.player.nitroActive) {
      const drain = 34 - (this.car.stats.nitro / 100) * 8;
      this.player.nitro = Math.max(0, this.player.nitro - drain * dt);
      if (this.player.nitro <= 0) {
        this.player.nitroActive = false;
      }
    } else {
      const driftRecharge = this.player.driftIntensity > 0.35 ? 14 : 0;
      this.player.nitro = Math.min(100, this.player.nitro + (8 + driftRecharge) * dt);
    }

    const targetNitroInt = this.player.nitroActive ? 1 : 0;
    this.player.nitroIntensity += (targetNitroInt - this.player.nitroIntensity) * (1 - Math.exp(-10 * dt));

    const extreme = EXTREME_LEVEL_THEMES[this.level.id];
    const extremeBonus = extreme && extreme.speedBonus ? extreme.speedBonus : 0;
    const maxSpeed = 520 + (this.car.stats.speed / 100) * 280 + extremeBonus + this.player.nitroIntensity * 320;
    const cruiseSpeed = 340 + extremeBonus * 0.6 + this.player.nitroIntensity * 380;
    const accelRate = 240 + (this.car.stats.accel / 100) * 160 + this.player.nitroIntensity * 420;
    const steerAccel = 1650 + (this.car.stats.handling / 100) * 850;
    const maxSteerSpeed = 360 + (this.car.stats.handling / 100) * 120;

    // 1. Separate Accelerator, Brake & Reverse Gear (preventing forward/reverse conflict)
    const accelPressed = this.input.up && !this.input.reverse;
    const reversePressed = this.input.reverse && !this.input.up;
    if (this.player.nitroActive) {
      this.player.speed = Math.min(maxSpeed, this.player.speed + accelRate * dt);
      this.camera.shake = Math.max(this.camera.shake, 1.8);
    } else if (this.input.down) {
      // Dedicated Brake: smoothly reduces speed and stops at 0 when held
      if (this.player.speed > 0) {
        this.player.speed = Math.max(0, this.player.speed - 420 * dt);
      } else if (this.player.speed < 0) {
        this.player.speed = Math.min(0, this.player.speed + 420 * dt);
      }
    } else if (reversePressed) {
      // Dedicated Reverse Gear: smoothly slows forward motion and accelerates backward
      const revRate = this.player.speed > 0 ? 640 : 380;
      this.player.speed = Math.max(-210, this.player.speed - revRate * dt);
    } else if (accelPressed) {
      // Dedicated Accelerator: smooth forward acceleration
      const fwdRate = this.player.speed < 0 ? 640 : accelRate;
      this.player.speed = Math.min(maxSpeed, this.player.speed + fwdRate * dt);
    } else if (this.player.speed < 0) {
      // Releasing reverse smoothly brings backward motion back to rest
      this.player.speed = Math.min(0, this.player.speed + 260 * dt);
    }
    // When forward accelerator or brake is released, preserve current forward speed naturally (no auto-stop)

    // 2. Responsive Speed-Sensitive Steering, Counter-Steer & Drifting
    const keySteer = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const wheelSteer = Math.max(-1, Math.min(1, this.input.wheelSteer || 0));
    const rawSteer = Math.abs(wheelSteer) > 0.04 ? wheelSteer : keySteer;
    this.player.steerInput += (rawSteer - this.player.steerInput) * (1 - Math.exp(-18 * dt));
    const reverseSign = this.player.speed < -10 ? -1 : 1;
    const steerDir = rawSteer * reverseSign;
    const speedSteerFactor = Math.min(1, 0.45 + Math.abs(this.player.speed) / 340);
    const handbrakeSliding = this.input.drift && Math.abs(this.player.speed) > 95;
    if (handbrakeSliding) {
      this.player.speed *= Math.pow(0.68, dt);
    }
    const isDrifting =
      rawSteer !== 0 &&
      Math.abs(this.player.speed) > 120 &&
      (handbrakeSliding || (Math.abs(this.player.vx) > 240 && this.player.speed > 420));

    const targetDrift = isDrifting ? 1 : handbrakeSliding ? 0.55 : 0;
    this.player.driftIntensity += (targetDrift - this.player.driftIntensity) * (1 - Math.exp(-9 * dt));

    const isRain = this.level.id === 4;
    const isSnow = this.level.id === 10;
    const driftBoostSteer = 1 + this.player.driftIntensity * 0.38;
    const counterSteerSnap = steerDir !== 0 && steerDir * this.player.vx < 0 ? 2.15 : 1.15;
    if (steerDir !== 0) {
      this.player.vx +=
        steerDir *
        steerAccel *
        counterSteerSnap *
        speedSteerFactor *
        driftBoostSteer *
        (isRain ? 0.86 : isSnow ? 0.8 : 1) *
        dt;
      const cap = maxSteerSpeed * speedSteerFactor * (1 + this.player.driftIntensity * 0.28);
      this.player.vx = Math.max(-cap, Math.min(cap, this.player.vx));
    } else {
      const gripDamp = handbrakeSliding ? 0.14 : isSnow ? 0.085 : isRain ? 0.048 : this.player.driftIntensity > 0.2 ? 0.018 : 0.001;
      this.player.vx *= Math.pow(gripDamp, dt);
      if (Math.abs(this.player.vx) < 2) this.player.vx = 0;
    }

    this.player.x += this.player.vx * dt;
    if (this.level.id === 7) {
      const slope = this.#getMountainCurveSlope(this.player.distancePx);
      this.player.x -= slope * this.player.speed * dt * 0.42;
    } else if (this.level.id === 8 || this.level.id === 10 || (EXTREME_LEVEL_THEMES[this.level.id]?.curved)) {
      const slope = this.#getForestCurveSlope(this.player.distancePx);
      this.player.x -= slope * this.player.speed * dt * (isSnow ? 0.45 : 0.34);
    }
    this.player.distancePx = Math.max(0, this.player.distancePx + this.player.speed * dt);
    this.camera.y = this.player.distancePx;

    // Car rotation while turning + momentum slip angle during handbrake/drift
    const targetSlip = steerDir * this.player.driftIntensity * (handbrakeSliding ? 0.36 : 0.26);
    this.player.slipAngle += (targetSlip - this.player.slipAngle) * (1 - Math.exp(-10 * dt));
    const steerTurnAngle = Math.max(-0.24, Math.min(0.24, this.player.vx / 520));
    const targetAngle = steerTurnAngle + this.player.slipAngle;
    this.player.angle += (targetAngle - this.player.angle) * (1 - Math.exp(-15 * dt));

    // Emit tire skid marks & drift smoke when drifting
    if (this.player.driftIntensity > 0.32 && Math.abs(this.player.vx) > 90) {
      const cosA = Math.cos(this.player.angle);
      const sinA = Math.sin(this.player.angle);
      const rearY = 28;
      for (const side of [-1, 1]) {
        const wx = this.player.x + side * 16 * cosA - rearY * sinA;
        const wy = side * 16 * sinA + rearY * cosA;
        this.skidMarks.push({
          x: wx,
          y: wy,
          alpha: 0.42 * this.player.driftIntensity,
          w: 5.5,
        });
      }
      if (Math.random() < dt * 36) {
        this.driftSmoke.push({
          x: this.player.x + (Math.random() - 0.5) * 26,
          y: 34,
          vx: -this.player.vx * 0.18 + (Math.random() - 0.5) * 24,
          vy: this.player.speed * 0.65,
          life: 1,
          size: 5 + Math.random() * 6,
        });
      }
    }

    for (let i = this.skidMarks.length - 1; i >= 0; i--) {
      const m = this.skidMarks[i];
      m.y += this.player.speed * dt;
      m.alpha -= dt * 0.45;
      if (m.alpha <= 0.02 || m.y > height * 0.45) {
        this.skidMarks.splice(i, 1);
      }
    }

    for (let i = this.driftSmoke.length - 1; i >= 0; i--) {
      const sm = this.driftSmoke[i];
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.size += dt * 14;
      sm.life -= dt * 2.1;
      if (sm.life <= 0) this.driftSmoke.splice(i, 1);
    }

    // Neon motion trails while boosting (or subtle cyberpunk ribbon in Level 6)
    if (this.player.nitroIntensity > 0.12 || (this.level.id === 6 && this.player.speed > 260)) {
      const cosA = Math.cos(this.player.angle);
      const sinA = Math.sin(this.player.angle);
      const rearY = 34;
      const trailLife = this.player.nitroIntensity > 0.12 ? this.player.nitroIntensity : 0.55;
      for (const side of [-1, 1]) {
        const tx = this.player.x + side * 14 * cosA - rearY * sinA;
        const ty = side * 14 * sinA + rearY * cosA;
        this.nitroTrails.push({
          x: tx,
          y: ty,
          len: 24 + trailLife * 34,
          life: trailLife,
          color: this.level.id === 6 && side === -1 ? "#ff2aa5" : "#00f0ff",
        });
      }
    }

    for (let i = this.nitroTrails.length - 1; i >= 0; i--) {
      const nt = this.nitroTrails[i];
      nt.y += this.player.speed * dt;
      nt.life -= dt * 4.2;
      if (nt.life <= 0 || nt.y > height * 0.45) {
        this.nitroTrails.splice(i, 1);
      }
    }

    // 3. Road Boundary Collision Detection (with Dynamic Branching Side Route)
    this.#updateSideRoute(roadHalfW, height);
    const { extra: sideExtra, phase: routePhase } = this.#getSideRouteExtraAt(this.player.distancePx);
    const leftExtra = this.sideRoute.active && this.sideRoute.side === -1 ? sideExtra : 0;
    const rightExtra = this.sideRoute.active && this.sideRoute.side === 1 ? sideExtra : 0;

    const minLimitX = -roadHalfW - leftExtra + this.player.width * 0.56;
    const maxLimitX = roadHalfW + rightExtra - this.player.width * 0.56;
    if (this.bumpCooldown > 0) this.bumpCooldown -= dt;

    if (this.player.x < minLimitX) {
      const isMergingGuide = routePhase === "merge" && this.sideRoute.side === -1;
      this.player.x = minLimitX;
      if (!isMergingGuide) {
        this.#handleBoundaryHit(-1, Math.abs(this.player.vx));
      }
      this.player.vx = isMergingGuide ? Math.max(95, Math.abs(this.player.vx) * 0.3) : Math.abs(this.player.vx) * 0.45 + 65;
    } else if (this.player.x > maxLimitX) {
      const isMergingGuide = routePhase === "merge" && this.sideRoute.side === 1;
      this.player.x = maxLimitX;
      if (!isMergingGuide) {
        this.#handleBoundaryHit(1, Math.abs(this.player.vx));
      }
      this.player.vx = isMergingGuide ? -Math.max(95, Math.abs(this.player.vx) * 0.3) : -(Math.abs(this.player.vx) * 0.45 + 65);
    }

    // 4. Smooth Top-Down Camera Follow (lateral tracking + speed look-ahead + impact shake)
    const targetCamX = this.player.x * 0.34;
    this.camera.x += (targetCamX - this.camera.x) * (1 - Math.exp(-8 * dt));
    const targetLeadY = Math.max(-28, Math.min(38, (this.player.speed - 280) * 0.065));
    this.camera.leadY += (targetLeadY - this.camera.leadY) * (1 - Math.exp(-5 * dt));
    if (this.camera.shake > 0) {
      this.camera.shake = Math.max(0, this.camera.shake - dt * 28);
    }

    // 5. Update Scenery Wrapping (Bidirectional for Forward & Reverse)
    const wrapSpan = Math.max(height + 400, 1400);
    for (const item of this.scenery) {
      item.yOffset += this.player.speed * dt;
      if (item.yOffset > wrapSpan) {
        item.yOffset -= wrapSpan;
        item.laneOffset = 48 + Math.random() * 190;
      } else if (item.yOffset < 0) {
        item.yOffset += wrapSpan;
        item.laneOffset = 48 + Math.random() * 190;
      }
    }

    // 6. Update Exhaust & Collision Sparks
    if (Math.random() < dt * (20 + this.player.speed * 0.04)) {
      const side = Math.random() > 0.5 ? 1 : -1;
      this.exhaust.push({
        x: this.player.x + side * 10,
        y: 38,
        vx: (Math.random() - 0.5) * 18,
        vy: 140 + this.player.speed * 0.25,
        life: 1,
        size: 2 + Math.random() * 2.5,
      });
    }

    for (let i = this.exhaust.length - 1; i >= 0; i--) {
      const p = this.exhaust[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 3.2;
      if (p.life <= 0) this.exhaust.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 2.8;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    for (const w of this.windLines) {
      w.y += (this.player.speed * 1.45) * dt;
      if (w.y > height + 80) {
        w.y = -80;
        w.x = (Math.random() - 0.5) * width * 1.1;
      }
    }

    // 7. Fuel Consumption & Countdown Timer (paused once finished or gameOver)
    if (!this.finished && !this.gameOver) {
      this.raceTime += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      const drainMult = this.level.id === 20 ? 1.4 : this.level.id === 5 ? 1.28 : 1;
      const drainRate = (2.0 + (this.player.speed / 720) * 2.2) * drainMult;
      this.player.fuel = Math.max(0, this.player.fuel - drainRate * dt);

      if (this.timeRemaining <= 0) {
        this.#triggerGameOver("time");
        return;
      }
    }
    if (this.refuelFlash > 0) this.refuelFlash = Math.max(0, this.refuelFlash - dt);

    this.fuelSpawnTimer -= dt;
    if (this.fuelSpawnTimer <= 0) {
      this.#spawnFuelCanister(roadHalfW, height);
      this.fuelSpawnTimer =
        this.level.id === 20
          ? 1.85 + Math.random() * 0.8
          : this.level.id === 5
            ? 1.55 + Math.random() * 0.75
            : this.level.id === 15
              ? 1.45 + Math.random() * 0.75
              : this.level.id === 2
                ? 1.35 + Math.random() * 0.75
                : 0.95 + Math.random() * 0.75;
    }

    const magnetRadius = 148;
    const collectRadius = 36;
    for (let i = this.fuelCans.length - 1; i >= 0; i--) {
      const can = this.fuelCans[i];
      can.y += this.player.speed * dt;
      can.phase += dt * 3.8;

      const dx = this.player.x - can.x;
      const dy = -can.y;
      const dist = Math.hypot(dx, dy);

      if (dist < magnetRadius) {
        can.magnetized = true;
        const pull = 1 - Math.exp(-11 * dt);
        can.x += dx * pull;
        can.y += dy * pull * 1.15;
      }

      if (dist < collectRadius) {
        this.#collectFuelCanister(can);
        this.fuelCans.splice(i, 1);
        continue;
      }

      if (can.y > height * 0.45) {
        this.fuelCans.splice(i, 1);
      }
    }

    for (let i = this.pickupBursts.length - 1; i >= 0; i--) {
      const b = this.pickupBursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt * 2.4;
      if (b.life <= 0) this.pickupBursts.splice(i, 1);
    }

    for (let i = this.pickupRings.length - 1; i >= 0; i--) {
      const r = this.pickupRings[i];
      r.radius += dt * 210;
      r.life -= dt * 2.4;
      if (r.life <= 0) this.pickupRings.splice(i, 1);
    }

    for (let i = this.floatingPopups.length - 1; i >= 0; i--) {
      const fp = this.floatingPopups[i];
      fp.y -= dt * 52;
      fp.life -= dt * 1.25;
      if (fp.life <= 0) this.floatingPopups.splice(i, 1);
    }

    // 8. Traffic & Obstacles Spawning, Movement & Collision Detection
    if (this.player.invulnTimer > 0) {
      this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    }

    this.trafficSpawnTimer -= dt;
    if (this.trafficSpawnTimer <= 0) {
      this.#spawnTrafficEntity(roadHalfW, height);
      const cfg = LEVEL_CONFIGS[this.level.id] || LEVEL_CONFIGS[1];
      this.trafficSpawnTimer = cfg.spawnMin + Math.random() * cfg.spawnRand;
    }

    // Cap particle arrays for consistent 60 FPS performance
    if (this.exhaust.length > 75) this.exhaust.splice(0, this.exhaust.length - 75);
    if (this.skidMarks.length > 110) this.skidMarks.splice(0, this.skidMarks.length - 110);
    if (this.nitroTrails.length > 80) this.nitroTrails.splice(0, this.nitroTrails.length - 80);
    if (this.pickupBursts.length > 90) this.pickupBursts.splice(0, this.pickupBursts.length - 90);

    // 9. Check Finish Line Crossing (Short Victory Celebration before modal)
    if (this.finished && this.player.speed > 0) {
      this.player.speed = Math.max(0, this.player.speed - 420 * dt);
    }
    if (!this.finished && !this.gameOver && this.player.distancePx >= this.targetDistancePx) {
      this.finished = true;
      this.player.nitroActive = false;
      this.clearInput();
      this.sound.playVictory();

      // Celebratory finish particles & shockwave for every level
      const burstCount = this.level.id === 20 ? 60 : 28;
      this.pickupRings.push({
        x: this.player.x,
        y: -10,
        radius: 20,
        color: this.level.id === 20 ? "#d4a853" : "#34c77b",
        life: 1.4,
      });
      for (let i = 0; i < burstCount; i++) {
        const ang = (Math.PI * 2 * i) / burstCount;
        const spd = 110 + Math.random() * 240;
        this.pickupBursts.push({
          x: this.player.x,
          y: -20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 3 === 0 ? "#d4a853" : i % 2 === 0 ? "#5ca8e6" : "#34c77b",
          size: 3 + Math.random() * 3,
          life: 1.4,
        });
      }
      this.floatingPopups.push({
        x: this.player.x,
        y: -58,
        text: this.level.id === 20 ? "FINAL VICTORY!" : "LEVEL COMPLETE!",
        color: "#34c77b",
        life: 1.4,
      });

      if (typeof this.onFinish === "function") {
        this.onFinish({
          time: this.raceTime,
          score: this.player.score,
          level: this.level,
          world: this.world,
        });
      }
    }

    const playerHitW = this.player.width * 0.78;
    const playerHitH = this.player.height * 0.82;

    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const obs = this.traffic[i];
      const relSpeed = this.player.speed - obs.speed;
      obs.y += relSpeed * dt;
      obs.phase += dt * 3;
      if (obs.kind === "machinery") {
        // Moving factory machinery arm oscillating across lanes
        obs.x = Math.sin(obs.phase * 0.9) * (roadHalfW * 0.62);
      } else if (obs.kind === "movingBarrier") {
        // Motorized moving barrier sliding smoothly across adjacent lanes
        const span = roadHalfW * 0.34;
        obs.x = Math.max(-roadHalfW + 34, Math.min(roadHalfW - 34, obs.baseX + Math.sin(obs.phase * 1.15) * span));
      }

      // Forgiving arcade AABB collision check
      if (!this.finished && !this.gameOver) {
        const dx = Math.abs(this.player.x - obs.x);
        const dy = Math.abs(0 - obs.y);
        const hitW = (playerHitW + obs.w * 0.82) * 0.5;
        const hitH = (playerHitH + obs.h * 0.82) * 0.5;

        if (dx < hitW && dy < hitH) {
          this.#handleTrafficCollision(obs);
          if (obs.kind === "barrier") {
            this.traffic.splice(i, 1);
            continue;
          }
        }
      }

      if (obs.y > height * 0.55 || obs.y < -height * 1.6) {
        this.traffic.splice(i, 1);
      }
    }

    // 10. Rain Storm / Thunder Road (Level 4 & Level 15)
    if (this.level.id === 4 || this.level.id === 15) {
      for (const r of this.raindrops) {
        r.y += r.speed * dt;
        r.x -= 0.14 * dt;
        if (r.y > 1) {
          r.y = -0.05;
          r.x = Math.random();
        }
        if (r.x < 0) r.x += 1;
      }

      if (Math.random() < dt * 28) {
        for (const side of [-1, 1]) {
          this.waterSplashes.push({
            x: this.player.x + side * 17,
            y: 34,
            vx: side * (16 + Math.random() * 26),
            vy: 120 + this.player.speed * 0.25,
            life: 1,
            size: 2.2 + Math.random() * 2.5,
          });
        }
      }

      this.puddleSpawnTimer -= dt;
      if (this.puddleSpawnTimer <= 0) {
        const lanes = [-roadHalfW * 0.65, -roadHalfW * 0.22, roadHalfW * 0.22, roadHalfW * 0.65];
        this.puddles.push({
          x: lanes[Math.floor(Math.random() * lanes.length)],
          y: -height * 0.85,
          rx: 30 + Math.random() * 14,
          ry: 16 + Math.random() * 8,
          hit: false,
        });
        this.puddleSpawnTimer = 1.15 + Math.random() * 0.9;
      }

      for (let i = this.puddles.length - 1; i >= 0; i--) {
        const pd = this.puddles[i];
        pd.y += this.player.speed * dt;
        if (!pd.hit && Math.abs(this.player.x - pd.x) < pd.rx + 14 && Math.abs(pd.y) < pd.ry + 22) {
          pd.hit = true;
          this.sound.playSplash();
          this.player.vx += (Math.random() > 0.5 ? 1 : -1) * 95;
          for (let s = 0; s < 14; s++) {
            const ang = Math.random() * Math.PI * 2;
            this.waterSplashes.push({
              x: this.player.x,
              y: 12,
              vx: Math.cos(ang) * (65 + Math.random() * 95),
              vy: Math.sin(ang) * 70 + 90,
              life: 1,
              size: 3 + Math.random() * 3,
            });
          }
        }
        if (pd.y > height * 0.45) this.puddles.splice(i, 1);
      }

      for (let i = this.waterSplashes.length - 1; i >= 0; i--) {
        const ws = this.waterSplashes[i];
        ws.x += ws.vx * dt;
        ws.y += ws.vy * dt;
        ws.life -= dt * 2.6;
        if (ws.life <= 0) this.waterSplashes.splice(i, 1);
      }

      // Thunder & Lightning flashes (more frequent in Level 15 Thunder Road)
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningAlpha = this.level.id === 15 ? 0.85 : 0.72;
        this.lightningTimer = (this.level.id === 15 ? 2.6 : 4.8) + Math.random() * 3.5;
        this.sound.playThunder();
      }
      if (this.lightningAlpha > 0) {
        this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.4);
      }
    }

    // 13. Level 8: Falling Forest Leaves
    if (this.level.id === 8) {
      for (const lf of this.forestLeaves) {
        lf.y += lf.speedY * dt;
        lf.x += Math.sin(this.raceTime * 2.2 + lf.phase) * 0.03 * dt;
        if (lf.y > 1.05) {
          lf.y = -0.05;
          lf.x = Math.random();
        }
      }
    }

    // 14. Level 9 & Level 18: Falling Bridge / Collapse Debris & Dust
    if (this.level.id === 9 || this.level.id === 18) {
      for (const db of this.bridgeDebris) {
        db.y += (db.vy + this.player.speed * 0.45) * dt;
        if (db.y > height + 40) {
          db.y = -40;
          db.x = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 240);
        }
      }
    }

    // 15. Level 10: Falling Snow & Crystalline Ice Tire Spray
    if (this.level.id === 10) {
      for (const sf of this.snowflakes) {
        sf.y += sf.speedY * dt;
        sf.x += Math.sin(this.raceTime * 1.8 + sf.phase) * 0.025 * dt;
        if (sf.y > 1.05) {
          sf.y = -0.05;
          sf.x = Math.random();
        }
      }

      if (Math.abs(this.player.vx) > 55 && Math.random() < dt * 36) {
        for (const side of [-1, 1]) {
          this.iceParticles.push({
            x: this.player.x + side * 16,
            y: 34,
            vx: side * (22 + Math.random() * 34) - this.player.vx * 0.15,
            vy: 110 + this.player.speed * 0.3,
            life: 1,
            size: 2.2 + Math.random() * 3,
          });
        }
      }

      for (let i = this.iceParticles.length - 1; i >= 0; i--) {
        const ip = this.iceParticles[i];
        ip.x += ip.vx * dt;
        ip.y += ip.vy * dt;
        ip.life -= dt * 2.4;
        if (ip.life <= 0) this.iceParticles.splice(i, 1);
      }
    }

    // 11. Desert Sandstorm / Volcano Embers (Level 5 & Level 11)
    if (this.level.id === 5 || this.level.id === 11) {
      for (const sp of this.sandParticles) {
        sp.x += sp.speed * dt;
        sp.y += 0.22 * dt;
        if (sp.x > 1.05) sp.x = -0.05;
        if (sp.y > 1.05) sp.y = -0.05;
      }

      if (Math.random() < dt * 32) {
        for (const side of [-1, 1]) {
          this.dustTrails.push({
            x: this.player.x + side * 16 + (Math.random() - 0.5) * 8,
            y: 36,
            vx: side * (12 + Math.random() * 20),
            vy: 90 + this.player.speed * 0.35,
            life: 1,
            size: 6 + Math.random() * 7,
          });
        }
      }

      for (let i = this.dustTrails.length - 1; i >= 0; i--) {
        const d = this.dustTrails[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.size += dt * 16;
        d.life -= dt * 1.9;
        if (d.life <= 0) this.dustTrails.splice(i, 1);
      }
    }

    // 12. Level 7 / 17: Drifting Clouds & Level 7 Falling Rock Obstacles
    if (this.level.id === 7 || this.level.id === 17) {
      for (const cl of this.clouds) {
        cl.x += cl.speed * dt;
        cl.y += (this.player.speed * 0.00018) * dt;
        if (cl.x > 1.15) cl.x = -0.15;
        if (cl.y > 1.15) cl.y = -0.15;
      }
    }

    if (this.level.id === 7) {
      this.rockSpawnTimer -= dt;
      if (this.rockSpawnTimer <= 0) {
        this.fallingRocks.push({
          x: (Math.random() - 0.5) * (roadHalfW * 1.4),
          y: -height * 0.72,
          fallProgress: 0,
          radius: 19 + Math.random() * 6,
        });
        this.rockSpawnTimer = 1.45 + Math.random() * 0.95;
      }

      for (let i = this.fallingRocks.length - 1; i >= 0; i--) {
        const rk = this.fallingRocks[i];
        rk.y += this.player.speed * dt;
        rk.fallProgress = Math.min(1, rk.fallProgress + dt * 1.15);

        if (rk.fallProgress >= 0.85 && Math.abs(this.player.x - rk.x) < rk.radius + 18 && Math.abs(rk.y) < rk.radius + 32) {
          this.#handleTrafficCollision({ x: rk.x, y: rk.y, w: rk.radius * 2, h: rk.radius * 2, kind: "rock" });
          this.fallingRocks.splice(i, 1);
          continue;
        }
        if (rk.y > height * 0.48) {
          this.fallingRocks.splice(i, 1);
        }
      }
    }
  }

  #spawnTrafficEntity(roadHalfW, height) {
    const cfg = LEVEL_CONFIGS[this.level.id] || LEVEL_CONFIGS[1];
    if (this.traffic.length >= cfg.maxActive) return;

    const lanes = cfg.lanes.map((f) => roadHalfW * f);
    const spawnY = -height * 0.88;

    // Always keep at least one full lane open and avoid repeating identical lane arrangements
    const blockedCount = lanes.filter((lx) =>
      this.traffic.some((t) => Math.abs(t.x - lx) < 32 && Math.abs(t.y - spawnY) < 250)
    ).length;
    if (blockedCount >= lanes.length - 1) return;

    let availableLanes = lanes.filter(
      (lx) => !this.traffic.some((t) => Math.abs(t.x - lx) < 32 && Math.abs(t.y - spawnY) < 230)
    );
    if (availableLanes.length > 1 && this.lastTrafficLane !== null) {
      const nonRepeat = availableLanes.filter((lx) => Math.abs(lx - this.lastTrafficLane) > 12);
      if (nonRepeat.length > 0) availableLanes = nonRepeat;
    }
    if (availableLanes.length === 0) return;

    const laneX = availableLanes[Math.floor(Math.random() * availableLanes.length)];
    this.lastTrafficLane = laneX;
    const archIdx = cfg.pool[Math.floor(Math.random() * cfg.pool.length)];
    const arch = TRAFFIC_ARCHETYPES[archIdx] || TRAFFIC_ARCHETYPES[0];

    this.traffic.push({
      x: laneX,
      baseX: laneX,
      y: spawnY,
      w: arch.w,
      h: arch.h,
      kind: arch.kind,
      speed: arch.speed * cfg.speedMult,
      body: arch.body,
      accent: arch.accent,
      phase: Math.random() * Math.PI * 2,
    });
  }

  #handleTrafficCollision(obs) {
    // Push player laterally away from the obstacle
    const pushDir = this.player.x >= obs.x ? 1 : -1;
    this.player.vx = pushDir * 240;
    this.player.speed = Math.max(130, this.player.speed * 0.58);
    obs.y -= 18;

    if (this.player.invulnTimer > 0) return;

    this.sound.playCrash();
    this.camera.shake = 14;
    this.player.invulnTimer = 1.6;
    this.player.lives = Math.max(0, this.player.lives - 1);
    if (this.sideRoute.active && this.sideRoute.entered) {
      this.sideRoute.damagedInShortcut = true;
    }

    const impactX = (this.player.x + obs.x) * 0.5;
    const impactY = obs.y * 0.5;

    // Expanding impact shockwave
    this.pickupRings.push({
      x: impactX,
      y: impactY,
      radius: 16,
      color: "#ff2a55",
      life: 1,
    });

    // Collision sparks & smoke burst
    for (let i = 0; i < 22; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 220;
      this.sparks.push({
        x: impactX,
        y: impactY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + 60,
        life: 1,
      });
    }
    for (let i = 0; i < 6; i++) {
      this.driftSmoke.push({
        x: impactX + (Math.random() - 0.5) * 20,
        y: impactY + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 50,
        vy: 50 + Math.random() * 70,
        life: 1,
        size: 8 + Math.random() * 8,
      });
    }

    if (this.player.lives === 0) {
      this.#triggerGameOver("lives");
    } else {
      this.floatingPopups.push({
        x: this.player.x,
        y: -52,
        text: "IMPACT!",
        color: "#ff2a55",
        life: 1,
      });
    }
  }

  #triggerGameOver(reason) {
    if (this.gameOver || this.finished) return;
    this.gameOver = true;
    this.paused = true;
    this.player.nitroActive = false;
    this.player.speed = 0;
    this.player.vx = 0;
    this.clearInput();
    this.sound.playGameOver();
    if (typeof this.onGameOver === "function") {
      this.onGameOver({
        reason,
        level: this.level,
        world: this.world,
        score: this.player.score,
        distancePx: this.player.distancePx,
      });
    }
  }

  #spawnFuelCanister(roadHalfW, height) {
    const cfg = LEVEL_CONFIGS[this.level.id] || LEVEL_CONFIGS[1];
    const idx = this.fuelSpawnCount++;
    const pattern = cfg.fuelPattern;
    let x = 0;
    let isSideRoute = false;

    if (pattern === "edges") {
      isSideRoute = true;
      x = (idx % 2 === 0 ? -1 : 1) * (roadHalfW - 26);
    } else if (pattern === "alternating") {
      x = (idx % 2 === 0 ? -0.52 : 0.52) * roadHalfW;
    } else if (pattern === "zigzag") {
      const seq = [-0.66, 0, 0.66, 0];
      x = seq[idx % seq.length] * roadHalfW;
    } else if (pattern === "slalom") {
      const seq = [-0.72, 0.72, -0.32, 0.32];
      x = seq[idx % seq.length] * roadHalfW;
      isSideRoute = Math.abs(seq[idx % seq.length]) > 0.68;
    } else if (pattern === "leftBias") {
      x = (idx % 3 === 0 ? 0.25 : -0.68) * roadHalfW;
    } else if (pattern === "rightBias") {
      x = (idx % 3 === 0 ? -0.25 : 0.68) * roadHalfW;
    } else if (pattern === "inner") {
      x = (idx % 2 === 0 ? -0.24 : 0.24) * roadHalfW;
    } else {
      const seq = [0, -0.45, 0.45];
      x = seq[idx % seq.length] * roadHalfW;
    }

    const isHidden = this.level.id === 6 && Math.random() < 0.45;
    this.fuelCans.push({
      x,
      y: -height * 0.85,
      isSideRoute,
      isHidden,
      fuelValue: isSideRoute ? 26 : isHidden ? 24 : 16,
      points: isSideRoute ? 300 : isHidden ? 350 : 100,
      phase: Math.random() * Math.PI * 2,
      magnetized: false,
    });
  }

  #collectFuelCanister(can) {
    this.player.fuel = Math.min(100, this.player.fuel + can.fuelValue);
    this.player.nitro = Math.min(100, this.player.nitro + 12);
    this.player.score += can.points;
    this.refuelFlash = 0.38;
    this.sound.playFuelPickup(can.isSideRoute);

    const burstColor = can.isSideRoute ? "#00f0ff" : "#ffb800";
    this.pickupRings.push({
      x: this.player.x,
      y: 0,
      radius: 18,
      color: burstColor,
      life: 1,
    });

    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
      const spd = 90 + Math.random() * 170;
      this.pickupBursts.push({
        x: this.player.x,
        y: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? burstColor : "#00e676",
        size: 2.5 + Math.random() * 2.5,
        life: 1,
      });
    }

    this.floatingPopups.push({
      x: this.player.x,
      y: -48,
      text: can.isSideRoute
        ? `RISKY ROUTE +${can.points}!`
        : can.isHidden
          ? `STEALTH FUEL +${can.points}!`
          : `+${can.fuelValue} FUEL`,
      color: can.isSideRoute || can.isHidden ? "#00f0ff" : "#00e676",
      life: 1,
    });
  }

  #handleBoundaryHit(side, impactSpeed) {
    if (this.bumpCooldown <= 0 && impactSpeed > 30) {
      this.sound.playBump();
      this.bumpCooldown = 0.18;
      this.camera.shake = Math.min(10, 4 + impactSpeed * 0.02);
      this.player.speed = Math.max(150, this.player.speed * 0.86);

      for (let i = 0; i < 12; i++) {
        this.sparks.push({
          x: this.player.x + side * (this.player.width * 0.5),
          y: (Math.random() - 0.5) * 30,
          vx: -side * (60 + Math.random() * 140),
          vy: 40 + Math.random() * 160,
          life: 1,
        });
      }
    }
  }

  #getRoadHalfWidth(width) {
    const cfg = this.level && LEVEL_CONFIGS[this.level.id];
    if (cfg) {
      return Math.min(width * cfg.widthFrac, cfg.maxHalfW);
    }
    return Math.min(width * 0.34, 245);
  }

  #getMountainCurveOffset(dist) {
    return Math.sin(dist * 0.0022) * 112 + Math.sin(dist * 0.0049) * 38;
  }

  #getMountainCurveSlope(dist) {
    return 0.0022 * 112 * Math.cos(dist * 0.0022) + 0.0049 * 38 * Math.cos(dist * 0.0049);
  }

  #getForestCurveOffset(dist) {
    return Math.sin(dist * 0.0017) * 82;
  }

  #getForestCurveSlope(dist) {
    return 0.0017 * 82 * Math.cos(dist * 0.0017);
  }

  #getSideRouteExtraAt(dist) {
    const sr = this.sideRoute;
    if (!sr.active) return { extra: 0, phase: "none" };
    const rel = dist - sr.startDist;
    const total = sr.forkLen + sr.straightLen + sr.mergeLen;
    if (rel < 0 || rel > total) return { extra: 0, phase: "none" };

    if (rel < sr.forkLen) {
      const t = rel / sr.forkLen;
      const smooth = t * t * (3 - 2 * t);
      return { extra: smooth * sr.width, phase: "fork" };
    }
    if (rel < sr.forkLen + sr.straightLen) {
      return { extra: sr.width, phase: "straight" };
    }
    const t = (rel - sr.forkLen - sr.straightLen) / sr.mergeLen;
    const smooth = 1 - t * t * (3 - 2 * t);
    return { extra: smooth * sr.width, phase: "merge" };
  }

  #updateSideRoute(roadHalfW, height) {
    const sr = this.sideRoute;
    const d = this.player.distancePx;

    if (!sr.active && d >= sr.nextRouteDist - height) {
      sr.active = true;
      sr.side = this.level.id === 3 || this.level.id === 20 ? -sr.side : Math.random() > 0.5 ? 1 : -1;
      sr.startDist = sr.nextRouteDist;
      sr.entered = false;
      sr.cleared = false;
      sr.damagedInShortcut = false;

      // Spawn high-reward fuel canisters inside the shortcut lane
      const isLevel3 = this.level.id === 3;
      const isLevel5 = this.level.id === 5;
      const extreme = EXTREME_LEVEL_THEMES[this.level.id];
      const count = this.level.id === 2 || isLevel3 || isLevel5 || extreme ? 4 : 3;
      const stepDist = this.level.id === 2 || isLevel3 || isLevel5 || extreme ? 400 : 520;
      const laneX = sr.side * (roadHalfW + sr.width * 0.48);
      for (let i = 0; i < count; i++) {
        const canDist = sr.startDist + sr.forkLen + 220 + i * stepDist;
        this.fuelCans.push({
          x: laneX,
          y: -(canDist - d),
          isSideRoute: true,
          fuelValue: extreme ? extreme.shortcutFuel : 32,
          points: extreme ? extreme.shortcutPts : isLevel3 ? 450 : 400,
          phase: i * 0.9,
          magnetized: false,
        });
      }

      // Level 3, Level 10, Level 15 & Level 20: Add dangerous shortcut hazards for true risk-vs-reward
      if (isLevel3 || this.level.id === 10 || this.level.id === 15 || this.level.id === 20) {
        const isFinal = this.level.id === 20;
        const hazardCount = isFinal ? 3 : 2;
        for (let b = 0; b < hazardCount; b++) {
          const hazardArch = isFinal
            ? TRAFFIC_ARCHETYPES[b % 2 === 0 ? 9 : 10]
            : this.level.id === 10
              ? TRAFFIC_ARCHETYPES[7]
              : this.level.id === 15
                ? TRAFFIC_ARCHETYPES[9]
                : TRAFFIC_ARCHETYPES[4];
          const bDist = sr.startDist + sr.forkLen + 380 + b * (isFinal ? 460 : 720);
          const offset = b % 2 === 0 ? 0.34 : 0.64;
          this.traffic.push({
            x: sr.side * (roadHalfW + sr.width * offset),
            baseX: sr.side * (roadHalfW + sr.width * offset),
            y: -(bDist - d),
            w: hazardArch.w,
            h: hazardArch.h,
            kind: hazardArch.kind,
            speed: hazardArch.speed,
            body: hazardArch.body,
            accent: hazardArch.accent,
            phase: b * 1.4,
          });
        }
      }
    }

    if (sr.active) {
      const total = sr.forkLen + sr.straightLen + sr.mergeLen;
      const inShortcutZone = sr.side * this.player.x > roadHalfW * 0.88;

      if (!sr.entered && d > sr.startDist + sr.forkLen * 0.5 && inShortcutZone) {
        sr.entered = true;
        const entryBonus = this.level.id === 5 ? 350 : 250;
        this.player.score += entryBonus;
        this.sound.playFuelPickup(true);
        this.floatingPopups.push({
          x: this.player.x,
          y: -50,
          text: this.level.id === 5 ? "HIDDEN SHORTCUT! +350" : "SHORTCUT! +250",
          color: "#00f0ff",
          life: 1.15,
        });
      }

      if (sr.entered && !sr.cleared && d > sr.startDist + total - 80) {
        sr.cleared = true;
        const smartBonus = this.level.id === 3 && !sr.damagedInShortcut ? 500 : 200;
        this.player.score += smartBonus;
        this.floatingPopups.push({
          x: this.player.x,
          y: -50,
          text: smartBonus === 500 ? "SMART ROUTE! +500" : "ROUTE CLEARED +200!",
          color: "#00e676",
          life: 1.2,
        });
      }

      if (d > sr.startDist + total + height * 0.6) {
        sr.active = false;
        sr.nextRouteDist = d + (this.level.id === 3 ? 1350 : this.level.id === 20 ? 1050 : 3400);
      }
    }
  }

  getRouteStatusText() {
    const sr = this.sideRoute;
    const d = this.player.distancePx;
    if (!sr.active) return null;

    const distToStart = sr.startDist - d;
    if (distToStart > 0 && distToStart < 1200) {
      return sr.side === 1 ? "SHORTCUT AHEAD (2X FUEL) >>>" : "<<< SHORTCUT AHEAD (2X FUEL)";
    }
    const { phase } = this.#getSideRouteExtraAt(d);
    if (phase === "fork") {
      return sr.side === 1 ? "BRANCH RIGHT FOR 2X FUEL >>>" : "<<< BRANCH LEFT FOR 2X FUEL";
    }
    if (phase === "straight") {
      return "RISKY SHORTCUT ACTIVE • 2X FUEL";
    }
    if (phase === "merge") {
      return "MERGING BACK TO MAIN ROAD";
    }
    return null;
  }

  render(ctx, width, height, time, glowEnabled) {
    const roadHalfW = this.#getRoadHalfWidth(width);
    const shakeX = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
    const shakeY = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;

    const roadCenterX = width * 0.5 - this.camera.x + shakeX;
    const carScreenY = height * 0.74 + this.camera.leadY + shakeY;

    // 1. Colorful World Ground Terrain
    this.#drawTerrain(ctx, width, height, roadCenterX, roadHalfW);

    // 2. Detailed Scrolling Top-Down Road & Curbs + Animated Finish Line
    const isCurvedExtreme = Boolean(EXTREME_LEVEL_THEMES[this.level.id]?.curved);
    if (this.level.id === 7 || this.level.id === 8 || this.level.id === 10 || isCurvedExtreme) {
      this.#drawMountainRoad(ctx, width, height, roadCenterX, carScreenY, roadHalfW, time, glowEnabled);
    } else {
      this.#drawScrollingRoad(ctx, width, height, roadCenterX, roadHalfW, glowEnabled);
      this.#drawSideRoute(ctx, height, roadCenterX, carScreenY, roadHalfW, time, glowEnabled);
    }
    this.#drawFinishLine(ctx, roadCenterX, carScreenY, roadHalfW, time, glowEnabled);

    // 3. Animated Roadside Scenery & Level-Specific Lighting
    this.#drawScenery(ctx, roadCenterX, roadHalfW, time, glowEnabled);
    if (this.level.id === 2) {
      this.#drawCityTrafficLights(ctx, height, roadCenterX, roadHalfW, time, glowEnabled);
    } else if (this.level.id === 6) {
      this.#drawNightStreetlights(ctx, height, roadCenterX, roadHalfW, glowEnabled);
    }

    // 4. Fuel Canisters, Puddles, Traffic, Falling Rocks, Exhaust & Pickup Bursts
    ctx.save();
    ctx.translate(roadCenterX, carScreenY);
    if (this.level.id === 4 || this.level.id === 15) {
      this.#drawPuddles(ctx, time);
    }
    this.#drawParticles(ctx, glowEnabled);
    this.#drawFuelCanisters(ctx, time, glowEnabled);
    this.#drawTraffic(ctx, time, glowEnabled);
    if (this.level.id === 7) {
      this.#drawFallingRocks(ctx);
    }

    // 5. Player Car (Top-Down)
    this.#drawTopDownCar(ctx, glowEnabled, time);
    this.#drawFloatingPopups(ctx);
    ctx.restore();

    // 6. High-Speed & Nitro Boost Wind Streaks
    if (this.player.speed > 380 || this.player.nitroIntensity > 0.1) {
      ctx.save();
      const speedAlpha = Math.min(1, Math.max((this.player.speed - 380) / 360, this.player.nitroIntensity));
      ctx.strokeStyle = this.player.nitroIntensity > 0.2 ? "#00f0ff" : this.world.accent;
      for (const w of this.windLines) {
        ctx.globalAlpha = w.alpha * speedAlpha * (1 + this.player.nitroIntensity * 0.7);
        ctx.lineWidth = 1.2 + this.player.nitroIntensity * 1.4;
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + w.x, w.y);
        ctx.lineTo(width * 0.5 + w.x, w.y + w.len * (1 + this.player.nitroIntensity * 0.85));
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Rain Storm / Thunder Road: Animated Rainfall & Lightning Flash
    if (this.level.id === 4 || this.level.id === 15) {
      ctx.save();
      ctx.strokeStyle = this.level.id === 15 ? "rgba(190, 235, 255, 0.62)" : "rgba(170, 225, 255, 0.48)";
      ctx.lineWidth = this.level.id === 15 ? 1.6 : 1.3;
      ctx.beginPath();
      for (const r of this.raindrops) {
        const rx = r.x * width;
        const ry = r.y * height;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + r.len);
      }
      ctx.stroke();

      if (this.lightningAlpha > 0.01) {
        ctx.fillStyle = `rgba(210, 240, 255, ${this.lightningAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();
    }

    // 8. Level 5 / Level 11: Sandstorm or Volcano Heat-Wave & Embers
    if (this.level.id === 5 || this.level.id === 11) {
      this.#drawDesertEffects(ctx, width, height, time);
    }

    // 9. Level 7 & Level 17 (Skyway): Drifting Clouds
    if (this.level.id === 7 || this.level.id === 17) {
      ctx.save();
      for (const cl of this.clouds) {
        ctx.fillStyle = `rgba(225, 240, 255, ${cl.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cl.x * width, cl.y * height, cl.r, 0, Math.PI * 2);
        ctx.arc(cl.x * width + cl.r * 0.55, cl.y * height + 8, cl.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 10. Level 8: Falling Forest Leaves & Golden Sunlight Shafts
    if (this.level.id === 8) {
      this.#drawForestEffects(ctx, width, height, time);
    }

    // 11. Level 9 & Level 18: Falling Bridge / Collapse Debris
    if (this.level.id === 9 || this.level.id === 18) {
      ctx.save();
      for (const db of this.bridgeDebris) {
        ctx.globalAlpha = db.alpha;
        ctx.fillStyle = "#8a96b2";
        ctx.fillRect(width * 0.5 + db.x, db.y, db.size, db.size * 1.4);
      }
      ctx.restore();
    }

    // 12. Level 10: Falling Snowflakes
    if (this.level.id === 10) {
      ctx.save();
      for (const sf of this.snowflakes) {
        ctx.globalAlpha = sf.alpha;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sf.x * width, sf.y * height, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  #drawTerrain(ctx, width, height, roadCenterX, roadHalfW) {
    if (this.level.id === 1) {
      // Level 1: Sunlit Countryside Meadow
      ctx.fillStyle = "#144225";
      ctx.fillRect(0, 0, width, height);

      const stripeH = 120;
      const offsetY = this.camera.y % (stripeH * 2);
      ctx.fillStyle = "#194f2d";
      for (let y = offsetY - stripeH * 2; y < height + stripeH; y += stripeH * 2) {
        ctx.fillRect(0, y, width, stripeH);
      }

      // Warm dirt/gravel countryside shoulder
      const apronW = 28;
      ctx.fillStyle = "#3a2e20";
      ctx.fillRect(roadCenterX - roadHalfW - apronW, 0, apronW, height);
      ctx.fillRect(roadCenterX + roadHalfW, 0, apronW, height);
      return;
    }

    if (this.level.id === 2) {
      // Level 2: Busy Animated Cyber-City Blocks & Sidewalks
      ctx.fillStyle = "#080d1c";
      ctx.fillRect(0, 0, width, height);

      const blockStep = 140;
      const offsetY = this.camera.y % blockStep;
      ctx.strokeStyle = "rgba(0, 240, 255, 0.14)";
      ctx.lineWidth = 1.5;
      for (let y = offsetY - blockStep; y < height + blockStep; y += blockStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Illuminated urban sidewalks
      const sideW = 30;
      ctx.fillStyle = "#162038";
      ctx.fillRect(roadCenterX - roadHalfW - sideW, 0, sideW, height);
      ctx.fillRect(roadCenterX + roadHalfW, 0, sideW, height);
      return;
    }

    if (this.level.id === 3) {
      // Level 3: Twilight Neon Overpass & Viaduct Girders
      ctx.fillStyle = "#0b071a";
      ctx.fillRect(0, 0, width, height);

      const girderStep = 180;
      const offsetY = this.camera.y % girderStep;
      ctx.fillStyle = "rgba(184, 77, 255, 0.1)";
      for (let y = offsetY - girderStep; y < height + girderStep; y += girderStep) {
        ctx.fillRect(0, y, width, 16);
      }

      const sideW = 24;
      ctx.fillStyle = "rgba(255, 42, 85, 0.14)";
      ctx.fillRect(roadCenterX - roadHalfW - sideW, 0, sideW, height);
      ctx.fillRect(roadCenterX + roadHalfW, 0, sideW, height);
      return;
    }

    if (this.level.id === 5) {
      // Level 5: Sun-Baked Desert Dunes & Golden Sand Shoulders
      ctx.fillStyle = "#7a3918";
      ctx.fillRect(0, 0, width, height);

      const duneH = 160;
      const offsetY = this.camera.y % (duneH * 2);
      ctx.fillStyle = "#91461f";
      for (let y = offsetY - duneH * 2; y < height + duneH; y += duneH * 2) {
        ctx.fillRect(0, y, width, duneH);
      }

      const sandW = 30;
      ctx.fillStyle = "#c97b38";
      ctx.fillRect(roadCenterX - roadHalfW - sandW, 0, sandW, height);
      ctx.fillRect(roadCenterX + roadHalfW, 0, sandW, height);
      return;
    }

    if (this.level.id === 6) {
      // Level 6: Futuristic Neon Night City
      ctx.fillStyle = "#03040b";
      ctx.fillRect(0, 0, width, height);

      const gridStep = 110;
      const offsetY = this.camera.y % gridStep;
      ctx.strokeStyle = "rgba(255, 42, 165, 0.16)";
      ctx.lineWidth = 1.2;
      for (let y = offsetY - gridStep; y < height + gridStep; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      return;
    }

    if (this.level.id === 7) {
      // Level 7: Dramatic Alpine Cliff Chasm
      const cliffGrad = ctx.createLinearGradient(0, 0, width, 0);
      cliffGrad.addColorStop(0, "#0b1324");
      cliffGrad.addColorStop(0.5, "#1b283f");
      cliffGrad.addColorStop(1, "#0b1324");
      ctx.fillStyle = cliffGrad;
      ctx.fillRect(0, 0, width, height);
      return;
    }

    if (this.level.id === 8) {
      // Level 8: Dense Mossy Forest Floor
      ctx.fillStyle = "#0b2916";
      ctx.fillRect(0, 0, width, height);
      const bandH = 140;
      const offsetY = this.camera.y % (bandH * 2);
      ctx.fillStyle = "#0f361d";
      for (let y = offsetY - bandH * 2; y < height + bandH; y += bandH * 2) {
        ctx.fillRect(0, y, width, bandH);
      }
      return;
    }

    if (this.level.id === 9) {
      // Level 9: Deep River Abyss Below Suspension Bridge
      ctx.fillStyle = "#050d1a";
      ctx.fillRect(0, 0, width, height);
      const waveH = 120;
      const offsetY = (this.camera.y * 0.35) % (waveH * 2);
      ctx.fillStyle = "rgba(0, 160, 220, 0.08)";
      for (let y = offsetY - waveH * 2; y < height + waveH; y += waveH * 2) {
        ctx.fillRect(0, y, width, waveH * 0.6);
      }
      return;
    }

    if (this.level.id === 10) {
      // Level 10: Snowy Winter Landscape & Ice Drifts
      ctx.fillStyle = "#0e2238";
      ctx.fillRect(0, 0, width, height);
      const driftH = 160;
      const offsetY = this.camera.y % (driftH * 2);
      ctx.fillStyle = "#163352";
      for (let y = offsetY - driftH * 2; y < height + driftH; y += driftH * 2) {
        ctx.fillRect(0, y, width, driftH);
      }
      return;
    }

    const extreme = EXTREME_LEVEL_THEMES[this.level.id];
    if (extreme) {
      ctx.fillStyle = extreme.bg;
      ctx.fillRect(0, 0, width, height);
      const bandH = 140;
      const offsetY = this.camera.y % (bandH * 2);
      ctx.fillStyle = extreme.band;
      for (let y = offsetY - bandH * 2; y < height + bandH; y += bandH * 2) {
        ctx.fillRect(0, y, width, bandH);
      }
      if (this.level.id === 13) {
        // Coastal Escape: sandy cliff on right side
        ctx.fillStyle = "#c2925a";
        ctx.fillRect(roadCenterX + roadHalfW, 0, width - (roadCenterX + roadHalfW), height);
      }
      return;
    }

    const { theme, accent } = this.world;
    const bgMap = {
      metropolis: "#060b16",
      canyon: "#24110b",
      glacier: "#0a1c2e",
      volcanic: "#160609",
    };
    ctx.fillStyle = bgMap[theme] || "#060b16";
    ctx.fillRect(0, 0, width, height);

    // Subtle scrolling terrain grid lines
    const gridSpacing = 90;
    const offsetY = this.camera.y % gridSpacing;
    ctx.save();
    ctx.strokeStyle = `${accent}14`;
    ctx.lineWidth = 1;
    for (let y = offsetY - gridSpacing; y < height + gridSpacing; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Shoulder dirt/apron flanking the road
    const apronW = 26;
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(roadCenterX - roadHalfW - apronW, 0, apronW, height);
    ctx.fillRect(roadCenterX + roadHalfW, 0, apronW, height);
  }

  #drawMountainRoad(ctx, width, height, roadCenterX, carScreenY, roadHalfW, time, glowEnabled) {
    const isForest = this.level.id === 8;
    const isSnow = this.level.id === 10;
    const extreme = EXTREME_LEVEL_THEMES[this.level.id];
    const getCurve = isForest || isSnow || extreme?.curved
      ? (d) => this.#getForestCurveOffset(d)
      : (d) => this.#getMountainCurveOffset(d);
    const step = 20;
    const baseCurve = getCurve(this.player.distancePx);
    const pts = [];
    for (let y = -step; y <= height + step; y += step) {
      const dist = this.player.distancePx + (carScreenY - y);
      const cx = roadCenterX + (getCurve(dist) - baseCurve);
      pts.push({ y, cx, dist });
    }

    ctx.save();
    // Winding asphalt
    ctx.fillStyle = extreme ? extreme.road : isSnow ? "#1b334f" : isForest ? "#1b2421" : "#1a2232";
    ctx.beginPath();
    ctx.moveTo(pts[0].cx - roadHalfW, pts[0].y);
    for (const p of pts) ctx.lineTo(p.cx - roadHalfW, p.y);
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].cx + roadHalfW, pts[i].y);
    ctx.closePath();
    ctx.fill();

    // Glowing guardrails / curbs
    ctx.strokeStyle = extreme ? extreme.curb : isSnow ? "#66e3ff" : isForest ? "#00e676" : "#ffb800";
    ctx.lineWidth = 4;
    if (glowEnabled) {
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
    }
    for (const side of [-1, 1]) {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const x = p.cx + side * roadHalfW;
        if (idx === 0) ctx.moveTo(x, p.y);
        else ctx.lineTo(x, p.y);
      });
      ctx.stroke();
    }

    // Center dashed line following the curve
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 3;
    for (const p of pts) {
      if (Math.floor(p.dist / 64) % 2 === 0) {
        ctx.beginPath();
        ctx.moveTo(p.cx, p.y);
        ctx.lineTo(p.cx, p.y + step * 0.8);
        ctx.stroke();
      }
    }

    // Animated Mountain Waterfalls cascading alongside cliff edges (Level 7 only)
    if (!isForest && !isSnow && !extreme) {
      const wfSpacing = 620;
    const wfOffset = this.camera.y % wfSpacing;
    for (let wy = wfOffset - wfSpacing; wy < height + wfSpacing; wy += wfSpacing) {
      const dist = this.player.distancePx + (carScreenY - wy);
      const cx = roadCenterX + (this.#getMountainCurveOffset(dist) - baseCurve);
      const wfX = cx - roadHalfW - 75;
      const wfGrad = ctx.createLinearGradient(wfX - 35, wy, wfX + 25, wy);
      wfGrad.addColorStop(0, "rgba(0, 210, 255, 0.15)");
      wfGrad.addColorStop(0.5, "rgba(150, 245, 255, 0.72)");
      wfGrad.addColorStop(1, "rgba(255, 255, 255, 0.85)");
      ctx.fillStyle = wfGrad;
      ctx.fillRect(wfX - 35, wy - 28, 60, 56);

      // Waterfall mist foam
      const foamR = 14 + Math.sin(time * 8 + wy) * 4;
      ctx.fillStyle = "rgba(220, 250, 255, 0.55)";
      ctx.beginPath();
      ctx.arc(wfX + 24, wy, foamR, 0, Math.PI * 2);
      ctx.fill();
    }
    }

    ctx.restore();
  }

  #drawFallingRocks(ctx) {
    ctx.save();
    for (const rk of this.fallingRocks) {
      // Warning target ring on the asphalt
      ctx.strokeStyle = "#ff2a55";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(rk.x, rk.y, rk.radius * (1.5 - rk.fallProgress * 0.5), 0, Math.PI * 2);
      ctx.stroke();

      // Falling boulder scaling down into place
      const scale = 2.1 - rk.fallProgress * 1.1;
      const drawY = rk.y - (1 - rk.fallProgress) * 95;
      ctx.globalAlpha = 0.4 + rk.fallProgress * 0.6;
      ctx.fillStyle = "#5c4b42";
      ctx.strokeStyle = "#ffb800";
      ctx.beginPath();
      ctx.arc(rk.x, drawY, rk.radius * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  #drawScrollingRoad(ctx, width, height, roadCenterX, roadHalfW, glowEnabled) {
    const { accent } = this.world;

    // Asphalt surface with worn tire-track grooves & subtle aggregate texture
    const roadGrad = ctx.createLinearGradient(roadCenterX - roadHalfW, 0, roadCenterX + roadHalfW, 0);
    roadGrad.addColorStop(0, "#1f232b");
    roadGrad.addColorStop(0.5, "#262b35");
    roadGrad.addColorStop(1, "#1f232b");
    ctx.fillStyle = roadGrad;
    ctx.fillRect(roadCenterX - roadHalfW, 0, roadHalfW * 2, height);

    // Subtle longitudinal tire-wear grooves
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (const laneFrac of [-0.72, -0.24, 0.24, 0.72]) {
      const lx = roadCenterX + roadHalfW * laneFrac;
      ctx.fillRect(lx - 14, 0, 7, height);
      ctx.fillRect(lx + 7, 0, 7, height);
    }

    // Subtle scrolling asphalt grain flecks
    const grainStep = 110;
    const grainOffset = this.camera.y % grainStep;
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    for (let y = grainOffset - grainStep; y < height + grainStep; y += grainStep) {
      ctx.fillRect(roadCenterX - roadHalfW * 0.62, y, 3, 4);
      ctx.fillRect(roadCenterX + roadHalfW * 0.38, y + 44, 3, 4);
      ctx.fillRect(roadCenterX - roadHalfW * 0.14, y + 78, 2, 3);
    }

    // Level 9: Moving Bridge Deck Sections
    if (this.level.id === 9) {
      const secH = 180;
      const secOffset = this.camera.y % (secH * 2);
      const t = performance.now() / 1000;
      for (let y = secOffset - secH * 2; y < height + secH; y += secH * 2) {
        const shift = Math.sin(t * 2.4 + y * 0.01) * 18;
        ctx.fillStyle = "rgba(255, 184, 0, 0.12)";
        ctx.fillRect(roadCenterX - roadHalfW + shift, y, roadHalfW * 2, secH * 0.75);
        ctx.fillStyle = "rgba(255, 184, 0, 0.45)";
        ctx.fillRect(roadCenterX - roadHalfW + shift, y, roadHalfW * 2, 3);
      }
    }

    // Realistic Motorsport Rumble Curbs on Left & Right Boundaries
    const curbH = 44;
    const curbOffset = this.camera.y % (curbH * 2);
    const curbW = 11;

    for (let y = curbOffset - curbH * 2; y < height + curbH; y += curbH) {
      const idx = Math.floor((y - curbOffset) / curbH);
      const isAlt = Math.abs(idx) % 2 === 0;
      ctx.fillStyle = isAlt ? "#b8353b" : "#dce3ec";
      ctx.fillRect(roadCenterX - roadHalfW, y, curbW, curbH - 1);
      ctx.fillRect(roadCenterX + roadHalfW - curbW, y, curbW, curbH - 1);
    }

    // Crisp Painted Edge Lines (Subtle & Grounded)
    const isUltimate = this.level.id === 20;
    const edgeColor = isUltimate ? "#d4a853" : "rgba(226, 232, 240, 0.72)";
    ctx.save();
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = isUltimate ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(roadCenterX - roadHalfW, 0);
    ctx.lineTo(roadCenterX - roadHalfW, height);
    ctx.moveTo(roadCenterX + roadHalfW, 0);
    ctx.lineTo(roadCenterX + roadHalfW, height);
    ctx.stroke();
    ctx.restore();

    // Lane Dashed Dividers matching each level's road layout (3-lane vs 4-lane)
    const cfg = LEVEL_CONFIGS[this.level.id];
    const dashStep = 84;
    const dashOffset = this.camera.y % dashStep;
    const laneOffsets =
      cfg && cfg.lanes.length === 3
        ? [-roadHalfW * 0.34, roadHalfW * 0.34]
        : [-roadHalfW * 0.5, 0, roadHalfW * 0.5];
    const isNightChase = this.level.id === 6;

    ctx.save();
    if (isNightChase && glowEnabled) {
      ctx.shadowBlur = 12;
    }
    for (const lx of laneOffsets) {
      const isCenter = lx === 0;
      ctx.fillStyle = isNightChase
        ? isCenter
          ? "#ff2aa5"
          : "#00f0ff"
        : isCenter
          ? "rgba(255, 184, 0, 0.72)"
          : "rgba(255, 255, 255, 0.28)";
      if (isNightChase && glowEnabled) {
        ctx.shadowColor = ctx.fillStyle;
      }
      const dashW = isCenter ? 5 : 3;
      for (let y = dashOffset - dashStep; y < height + dashStep; y += dashStep) {
        ctx.fillRect(roadCenterX + lx - dashW * 0.5, y, dashW, 42);
      }
    }
    ctx.restore();
  }

  #drawNightStreetlights(ctx, height, roadCenterX, roadHalfW, glowEnabled) {
    const spacing = 320;
    const offsetY = this.camera.y % spacing;

    ctx.save();
    for (let y = offsetY - spacing; y < height + spacing; y += spacing) {
      for (const side of [-1, 1]) {
        const lx = roadCenterX + side * (roadHalfW + 14);
        const color = side === -1 ? "#ff2aa5" : "#00f0ff";

        // Volumetric streetlight pool onto the road
        const poolGrad = ctx.createRadialGradient(lx - side * 24, y, 4, lx - side * 24, y, 95);
        poolGrad.addColorStop(0, side === -1 ? "rgba(255, 42, 165, 0.22)" : "rgba(0, 240, 255, 0.22)");
        poolGrad.addColorStop(1, "transparent");
        ctx.fillStyle = poolGrad;
        ctx.beginPath();
        ctx.arc(lx - side * 24, y, 95, 0, Math.PI * 2);
        ctx.fill();

        // Glowing lamp head
        ctx.fillStyle = color;
        if (glowEnabled) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 16;
        }
        ctx.beginPath();
        ctx.arc(lx, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  #drawCityTrafficLights(ctx, height, roadCenterX, roadHalfW, time, glowEnabled) {
    const spacing = 540;
    const offsetY = this.camera.y % spacing;
    const cycle = Math.floor(time * 0.9) % 3; // 0: Green, 1: Amber, 2: Red

    ctx.save();
    for (let y = offsetY - spacing; y < height + spacing; y += spacing) {
      for (const side of [-1, 1]) {
        const lx = roadCenterX + side * (roadHalfW + 18);

        // Traffic light housing
        ctx.fillStyle = "#0d1220";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(lx - 9, y - 22, 18, 44, 4);
        ctx.fill();
        ctx.stroke();

        // Red, Amber, Green LEDs
        const lights = [
          { dy: -12, color: "#ff2a55", active: cycle === 2 },
          { dy: 0, color: "#ffb800", active: cycle === 1 },
          { dy: 12, color: "#00e676", active: cycle === 0 },
        ];
        for (const l of lights) {
          ctx.fillStyle = l.active ? l.color : "rgba(255, 255, 255, 0.12)";
          if (l.active && glowEnabled) {
            ctx.shadowColor = l.color;
            ctx.shadowBlur = 14;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.beginPath();
          ctx.arc(lx, y + l.dy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  #drawSideRoute(ctx, height, roadCenterX, carScreenY, roadHalfW, time, glowEnabled) {
    const sr = this.sideRoute;
    if (!sr.active) return;

    const step = 24;
    const points = [];
    for (let screenY = -step; screenY <= height + step; screenY += step) {
      const dist = this.player.distancePx + (carScreenY - screenY);
      const { extra } = this.#getSideRouteExtraAt(dist);
      if (extra > 1) {
        points.push({ screenY, extra, dist });
      }
    }
    if (points.length < 2) return;

    const side = sr.side;
    ctx.save();

    // Branching asphalt strip
    ctx.fillStyle = "#142038";
    ctx.beginPath();
    ctx.moveTo(roadCenterX + side * roadHalfW, points[0].screenY);
    for (const pt of points) {
      ctx.lineTo(roadCenterX + side * (roadHalfW + pt.extra), pt.screenY);
    }
    for (let i = points.length - 1; i >= 0; i--) {
      ctx.lineTo(roadCenterX + side * roadHalfW, points[i].screenY);
    }
    ctx.closePath();
    ctx.fill();

    // Glowing neon cyan outer curb
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 3.5;
    if (glowEnabled) {
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    points.forEach((pt, idx) => {
      const x = roadCenterX + side * (roadHalfW + pt.extra);
      if (idx === 0) ctx.moveTo(x, pt.screenY);
      else ctx.lineTo(x, pt.screenY);
    });
    ctx.stroke();

    // Animated chevron arrows inside the shortcut lane
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(0, 240, 255, 0.72)";
    ctx.lineWidth = 2.5;
    for (const pt of points) {
      if (pt.extra > sr.width * 0.45 && Math.floor(pt.dist / 120) % 2 === 0 && pt.dist % 120 < step) {
        const cx = roadCenterX + side * (roadHalfW + pt.extra * 0.5);
        const pulse = 0.5 + 0.5 * Math.sin(time * 6 - pt.dist * 0.02);
        ctx.globalAlpha = 0.35 + 0.55 * pulse;
        ctx.beginPath();
        ctx.moveTo(cx - 10, pt.screenY + 8);
        ctx.lineTo(cx, pt.screenY - 6);
        ctx.lineTo(cx + 10, pt.screenY + 8);
        ctx.stroke();
      }
    }

    // Diamond Warning Sign & Directional Road Arrows ahead of the split
    const forkScreenY = carScreenY - (sr.startDist - this.player.distancePx);
    if (forkScreenY > -120 && forkScreenY < height + 180) {
      const signX = roadCenterX + side * (roadHalfW + 24);
      const signY = forkScreenY + 130;
      const blink = 0.65 + 0.35 * Math.sin(time * 7);

      ctx.globalAlpha = blink;
      ctx.save();
      ctx.translate(signX, signY);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#ffb800";
      ctx.strokeStyle = "#05070d";
      ctx.lineWidth = 2;
      ctx.fillRect(-13, -13, 26, 26);
      ctx.strokeRect(-13, -13, 26, 26);
      ctx.restore();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#05070d";
      ctx.font = "900 15px Orbitron, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", signX, signY + 5);

      // Painted glowing road arrow pointing into the shortcut
      const arrowX = roadCenterX + side * (roadHalfW - 42);
      const arrowY = forkScreenY + 60;
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(arrowX - side * 12, arrowY + 12);
      ctx.lineTo(arrowX + side * 12, arrowY - 12);
      ctx.lineTo(arrowX + side * 2, arrowY - 12);
      ctx.moveTo(arrowX + side * 12, arrowY - 12);
      ctx.lineTo(arrowX + side * 12, arrowY - 2);
      ctx.stroke();
    }

    // Realistic Fuel Station Canopy & Pump Islands along the Side Route
    const stationScreenY = carScreenY - (sr.startDist + sr.forkLen + 360 - this.player.distancePx);
    if (stationScreenY > -160 && stationScreenY < height + 160) {
      const stX = roadCenterX + side * (roadHalfW + sr.width + 26);
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.fillRect(stX - 24 + 6, stationScreenY - 68 + 8, 48, 136);
      ctx.fillStyle = "#1e2633";
      ctx.strokeStyle = "#d4a853";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(stX - 24, stationScreenY - 68, 48, 136, 5);
      ctx.fill();
      ctx.stroke();
      for (const py of [-36, 0, 36]) {
        ctx.fillStyle = "#34c77b";
        ctx.fillRect(stX - 6, stationScreenY + py - 6, 12, 12);
      }
      ctx.fillStyle = "#eef2f7";
      ctx.font = "800 9px Orbitron, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FUEL", stX, stationScreenY - 48);
      ctx.restore();
    }

    ctx.restore();
  }

  #drawFinishLine(ctx, roadCenterX, carScreenY, roadHalfW, time, glowEnabled) {
    const finishScreenY = carScreenY - (this.targetDistancePx - this.player.distancePx);
    if (finishScreenY < -80 || finishScreenY > carScreenY + 300) return;

    ctx.save();
    const cols = 12;
    const rows = 2;
    const cellW = (roadHalfW * 2) / cols;
    const cellH = 14;

    // Animated checkered strip
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#0b0f1a";
        ctx.fillRect(
          roadCenterX - roadHalfW + c * cellW,
          finishScreenY - cellH + r * cellH,
          cellW + 0.5,
          cellH
        );
      }
    }

    // Glowing finish arch line & waving side beacons
    const isDesertFinish = this.level.id === 5;
    const isForestFinish = this.level.id === 8;
    const isBridgeFinish = this.level.id === 9;
    const isSnowFinish = this.level.id === 10;
    const archColor = isDesertFinish || isBridgeFinish ? "#ffb800" : isSnowFinish ? "#66e3ff" : "#00e676";
    ctx.strokeStyle = archColor;
    ctx.lineWidth = 3;
    if (glowEnabled) {
      ctx.shadowColor = archColor;
      ctx.shadowBlur = 18;
    }
    ctx.strokeRect(roadCenterX - roadHalfW, finishScreenY - cellH, roadHalfW * 2, cellH * rows);

    for (const side of [-1, 1]) {
      const fx = roadCenterX + side * (roadHalfW + 16);
      const wave = Math.sin(time * 8) * 4;
      ctx.fillStyle = archColor;
      ctx.beginPath();
      ctx.arc(fx, finishScreenY + wave * 0.25, 8, 0, Math.PI * 2);
      ctx.fill();

      if (isDesertFinish) {
        // Fluttering desert oasis pennant banner
        ctx.fillStyle = "#ff2a55";
        ctx.beginPath();
        ctx.moveTo(fx, finishScreenY - 12);
        ctx.lineTo(fx + side * 24, finishScreenY - 4 + wave);
        ctx.lineTo(fx, finishScreenY + 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = isDesertFinish || isBridgeFinish ? "#ffe082" : "#ffffff";
    ctx.font = "900 14px Orbitron, sans-serif";
    ctx.textAlign = "center";
    const extreme = EXTREME_LEVEL_THEMES[this.level.id];
    const finishText = extreme
      ? extreme.finishLabel
      : isDesertFinish
        ? "OASIS FINISH"
        : isForestFinish
          ? "FOREST FINISH"
          : isBridgeFinish
            ? "BRIDGE CLEARED"
            : isSnowFinish
              ? "WINTER FINISH"
              : "FINISH";
    ctx.fillText(finishText, roadCenterX, finishScreenY - cellH - 10);
    ctx.restore();
  }

  #drawForestEffects(ctx, width, height, time) {
    ctx.save();
    // Warm golden sunlight shafts through forest canopy
    for (let i = 0; i < 3; i++) {
      const sx = width * (0.18 + i * 0.32) + Math.sin(time * 0.4 + i) * 20;
      const beamGrad = ctx.createLinearGradient(sx, 0, sx + 140, height * 0.7);
      beamGrad.addColorStop(0, "rgba(255, 224, 130, 0.14)");
      beamGrad.addColorStop(1, "transparent");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 95, 0);
      ctx.lineTo(sx + 230, height * 0.75);
      ctx.lineTo(sx + 80, height * 0.75);
      ctx.closePath();
      ctx.fill();
    }

    // Fluttering falling forest leaves
    for (const lf of this.forestLeaves) {
      ctx.save();
      ctx.translate(lf.x * width, lf.y * height);
      ctx.rotate(time * 2.5 + lf.phase);
      ctx.fillStyle = lf.color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.size, lf.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  #drawDesertEffects(ctx, width, height, time) {
    ctx.save();
    // Shimmering heat-wave mirage bands
    for (let i = 0; i < 4; i++) {
      const hy = 70 + i * 55 + Math.sin(time * 3.5 + i) * 6;
      const grad = ctx.createLinearGradient(0, hy - 10, 0, hy + 10);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.5, "rgba(255, 200, 110, 0.08)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, hy - 10, width, 20);
    }

    // Animated sandstorm particles
    ctx.fillStyle = "#f2c17d";
    for (const sp of this.sandParticles) {
      ctx.globalAlpha = sp.alpha;
      ctx.fillRect(sp.x * width, sp.y * height, sp.size * 2.2, sp.size * 0.8);
    }
    ctx.restore();
  }

  #drawScenery(ctx, roadCenterX, roadHalfW, time, glowEnabled) {
    const isCountryside = this.level.id === 1;
    const isDesert = this.level.id === 5;
    const { theme, accent } = this.world;

    for (const item of this.scenery) {
      const x = roadCenterX + item.side * (roadHalfW + item.laneOffset);
      const y = item.yOffset - 120;
      const s = item.scale;
      const pulse = 0.7 + 0.3 * Math.sin(time * 3 + item.phase);

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);

      if (this.level.id === 7) {
        // Level 7: Snow-Dusted Alpine Peaks & Pine Trees
        if (item.kind === 0) {
          ctx.fillStyle = "#2b3d59";
          ctx.beginPath();
          ctx.moveTo(-26, 18);
          ctx.lineTo(0, -24);
          ctx.lineTo(26, 18);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#e6f4ff";
          ctx.beginPath();
          ctx.moveTo(-9, -9);
          ctx.lineTo(0, -24);
          ctx.lineTo(9, -9);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = "#165239";
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      if (this.level.id === 10) {
        // Level 10: Snow-Frosted Pines & Glowing Ice Crystals
        if (item.kind === 0 || item.kind === 1) {
          ctx.fillStyle = "#164663";
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#e6f6ff";
          ctx.beginPath();
          ctx.arc(-3, -3, 12, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#66e3ff";
          if (glowEnabled) {
            ctx.shadowColor = "#66e3ff";
            ctx.shadowBlur = 12 * pulse;
          }
          ctx.beginPath();
          ctx.moveTo(0, -16);
          ctx.lineTo(12, 0);
          ctx.lineTo(0, 16);
          ctx.lineTo(-12, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      if (this.level.id === 9) {
        // Level 9: Steel Suspension Bridge Towers & Tension Cables
        ctx.fillStyle = "#2b3648";
        ctx.fillRect(-16, -22, 32, 44);
        ctx.strokeStyle = "#ffb800";
        ctx.lineWidth = 2;
        ctx.strokeRect(-16, -22, 32, 44);

        ctx.strokeStyle = "rgba(180, 210, 255, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-item.side * 65, -40);
        ctx.moveTo(0, 0);
        ctx.lineTo(-item.side * 65, 40);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (this.level.id === 8) {
        // Level 8: Dense Swaying Forest Trees & Moving Animal-Crossing Warning Signs
        const sway = Math.sin(time * 2.2 + item.phase) * 3;
        if (item.kind === 0 || item.kind === 1) {
          ctx.fillStyle = "#082110";
          ctx.beginPath();
          ctx.arc(3 + sway, 4, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = item.kind === 0 ? "#1b6b33" : "#258542";
          ctx.beginPath();
          ctx.arc(sway, 0, 23, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#4caf50";
          ctx.beginPath();
          ctx.arc(-4 + sway, -5, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Moving Animal-Crossing Diamond Warning Sign
          const bob = Math.sin(time * 5 + item.phase) * 3;
          ctx.save();
          ctx.translate(0, bob);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "#ffb800";
          ctx.strokeStyle = "#05070d";
          ctx.lineWidth = 2;
          ctx.fillRect(-13, -13, 26, 26);
          ctx.strokeRect(-13, -13, 26, 26);
          ctx.restore();
          ctx.fillStyle = "#05070d";
          ctx.font = "900 11px Orbitron, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("DEER", 0, bob + 4);
        }
        ctx.restore();
        continue;
      }

      if (isDesert) {
        if (item.kind === 0) {
          // Red-rock desert mesa
          ctx.fillStyle = "#5c2512";
          ctx.beginPath();
          ctx.moveTo(-22, 14);
          ctx.lineTo(-14, -16);
          ctx.lineTo(14, -16);
          ctx.lineTo(22, 14);
          ctx.closePath();
          ctx.fill();
        } else if (item.kind === 1) {
          // Saguaro cactus
          ctx.fillStyle = "#2b8a44";
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(-15, -3, 30, 6);
        } else {
          // Sun-bleached boulder
          ctx.fillStyle = "#a6633c";
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      if (isCountryside) {
        if (item.kind === 0) {
          // Lush countryside tree with directional cast shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
          ctx.beginPath();
          ctx.ellipse(8, 10, 22, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#144725";
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#226e3b";
          ctx.beginPath();
          ctx.arc(-2, -2, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#369452";
          ctx.beginPath();
          ctx.arc(-5, -5, 10, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.kind === 1) {
          // Countryside barn / cabin roof with cast shadow & ridge
          ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
          ctx.fillRect(-11, -6, 34, 26);
          ctx.fillStyle = "#7a2622";
          ctx.fillRect(-17, -13, 34, 26);
          ctx.fillStyle = "#96342f";
          ctx.fillRect(-17, -13, 34, 13);
          ctx.fillStyle = "#d9c8ae";
          ctx.fillRect(-17, -1, 34, 2.5);
        } else {
          // Wildflower cluster & bush
          ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
          ctx.beginPath();
          ctx.arc(4, 5, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#266338";
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#e6c35c";
          ctx.beginPath();
          ctx.arc(-4, -3, 3, 0, Math.PI * 2);
          ctx.arc(4, 3, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      if (this.level.id === 2) {
        // Level 2: Bustling City Skyscrapers, Windows & Neon Billboards
        if (item.kind === 0 || item.kind === 1) {
          ctx.fillStyle = "#0f172e";
          ctx.fillRect(-24, -24, 48, 48);
          ctx.strokeStyle = item.kind === 0 ? "#00f0ff" : "#ffb800";
          ctx.lineWidth = 1.8;
          if (glowEnabled) {
            ctx.shadowColor = ctx.strokeStyle;
            ctx.shadowBlur = 10;
          }
          ctx.strokeRect(-24, -24, 48, 48);
          // Lit office windows
          ctx.shadowBlur = 0;
          ctx.fillStyle = item.kind === 0 ? "rgba(0, 240, 255, 0.55)" : "rgba(255, 184, 0, 0.55)";
          for (let wx = -16; wx <= 8; wx += 12) {
            for (let wy = -16; wy <= 8; wy += 12) {
              if ((wx + wy + Math.floor(time * 0.8)) % 3 !== 0) {
                ctx.fillRect(wx, wy, 7, 7);
              }
            }
          }
        } else {
          // Animated Neon City Billboard
          ctx.fillStyle = "#1a0e2e";
          ctx.fillRect(-22, -10, 44, 20);
          ctx.strokeStyle = "#ff2a55";
          ctx.lineWidth = 2;
          if (glowEnabled) {
            ctx.shadowColor = "#ff2a55";
            ctx.shadowBlur = 14 * pulse;
          }
          ctx.strokeRect(-22, -10, 44, 20);
        }
        ctx.restore();
        continue;
      }

      if (theme === "metropolis") {
        // Neon streetlamp / cyber tower
        ctx.fillStyle = "#0e172c";
        ctx.fillRect(-14, -14, 28, 28);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        if (glowEnabled) {
          ctx.shadowColor = accent;
          ctx.shadowBlur = 14 * pulse;
        }
        ctx.strokeRect(-14, -14, 28, 28);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (theme === "canyon") {
        // Desert rock or cactus
        if (item.kind === 0) {
          ctx.fillStyle = "#5c2b1b";
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#8a4126";
          ctx.beginPath();
          ctx.arc(-4, -4, 10, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#2b9e56";
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(-15, -3, 30, 6);
        }
      } else if (theme === "glacier") {
        // Frosted pine or glowing ice crystal
        if (item.kind === 0) {
          ctx.fillStyle = "#165070";
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#d9f7ff";
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = accent;
          if (glowEnabled) {
            ctx.shadowColor = accent;
            ctx.shadowBlur = 12 * pulse;
          }
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(11, 0);
          ctx.lineTo(0, 14);
          ctx.lineTo(-11, 0);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Volcanic obsidian spire & glowing magma vent
        ctx.fillStyle = "#1f090e";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
        if (glowEnabled) {
          ctx.shadowColor = accent;
          ctx.shadowBlur = 16 * pulse;
        }
        ctx.beginPath();
        ctx.arc(0, 0, 7 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  #drawParticles(ctx, glowEnabled) {
    ctx.save();
    const isSnow = this.level.id === 10;
    for (const m of this.skidMarks) {
      ctx.fillStyle = isSnow
        ? `rgba(190, 235, 255, ${m.alpha.toFixed(2)})`
        : `rgba(8, 10, 16, ${m.alpha.toFixed(2)})`;
      ctx.fillRect(m.x - m.w * 0.5, m.y, m.w, 12);
    }

    for (const ip of this.iceParticles) {
      ctx.globalAlpha = Math.max(0, ip.life * 0.85);
      ctx.fillStyle = "#d4f5ff";
      ctx.beginPath();
      ctx.arc(ip.x, ip.y, ip.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const sm of this.driftSmoke) {
      ctx.globalAlpha = Math.max(0, sm.life * 0.34);
      ctx.fillStyle = "#e8f2ff";
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const nt of this.nitroTrails) {
      ctx.globalAlpha = Math.max(0, nt.life * 0.75);
      ctx.strokeStyle = nt.color || "#00f0ff";
      ctx.lineWidth = 4;
      if (glowEnabled) {
        ctx.shadowColor = nt.color || "#00f0ff";
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.moveTo(nt.x, nt.y);
      ctx.lineTo(nt.x, nt.y + nt.len);
      ctx.stroke();
    }

    for (const p of this.exhaust) {
      ctx.globalAlpha = Math.max(0, p.life * 0.85);
      ctx.fillStyle = this.car.colors.exhaust;
      if (glowEnabled) {
        ctx.shadowColor = this.car.colors.exhaust;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = "#ffe57f";
      if (glowEnabled) {
        ctx.shadowColor = "#ffb800";
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const r of this.pickupRings) {
      ctx.globalAlpha = Math.max(0, r.life * 0.8);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      if (glowEnabled) {
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const b of this.pickupBursts) {
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.fillStyle = b.color;
      if (glowEnabled) {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const ws of this.waterSplashes) {
      ctx.globalAlpha = Math.max(0, ws.life * 0.75);
      ctx.fillStyle = "#b8ecff";
      ctx.beginPath();
      ctx.arc(ws.x, ws.y, ws.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const d of this.dustTrails) {
      ctx.globalAlpha = Math.max(0, d.life * 0.42);
      ctx.fillStyle = "#e0a96d";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  #drawPuddles(ctx, time) {
    ctx.save();
    for (const pd of this.puddles) {
      const shimmer = 0.25 + 0.15 * Math.sin(time * 4 + pd.x);
      ctx.fillStyle = `rgba(90, 185, 255, ${shimmer.toFixed(2)})`;
      ctx.strokeStyle = "rgba(180, 235, 255, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  #drawFuelCanisters(ctx, time, glowEnabled) {
    for (const can of this.fuelCans) {
      const bobY = Math.sin(can.phase) * 5;
      const rot = Math.sin(can.phase * 0.7) * 0.24 + (can.magnetized ? time * 4 : 0);
      const primary = can.isSideRoute ? "#00f0ff" : can.isHidden ? "#ff2aa5" : "#ffb800";
      const dark = can.isSideRoute ? "#083344" : can.isHidden ? "#330824" : "#592800";

      ctx.save();
      ctx.translate(can.x, can.y + bobY);
      if (can.isHidden && !can.magnetized) {
        ctx.globalAlpha = 0.28 + 0.35 * (0.5 + 0.5 * Math.sin(time * 5 + can.phase));
      }

      // Level 4: Wet-asphalt mirror reflection under fuel canister
      if (this.level.id === 4) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.ellipse(0, 24 - bobY, 13, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Pulsing neon ground halo
      const haloR = can.magnetized ? 26 : 21 + Math.sin(can.phase) * 3;
      ctx.strokeStyle = primary;
      ctx.globalAlpha = can.magnetized ? 0.85 : 0.45;
      ctx.lineWidth = 2;
      if (glowEnabled) {
        ctx.shadowColor = primary;
        ctx.shadowBlur = can.isSideRoute ? 18 : 12;
      }
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating fuel canister body
      ctx.globalAlpha = 1;
      ctx.rotate(rot);
      ctx.fillStyle = dark;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-11, -14, 22, 28, 4);
      ctx.fill();
      ctx.stroke();

      // Canister handle & stripe
      ctx.fillStyle = primary;
      ctx.fillRect(-5, -18, 10, 4);
      ctx.fillRect(-7, -3, 14, 6);

      if (can.isSideRoute) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px Orbitron, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("2X", 0, 10);
      }

      ctx.restore();
    }
  }

  #drawFloatingPopups(ctx) {
    ctx.save();
    ctx.font = "900 13px Orbitron, sans-serif";
    ctx.textAlign = "center";
    for (const fp of this.floatingPopups) {
      ctx.globalAlpha = Math.max(0, fp.life);
      ctx.fillStyle = fp.color;
      ctx.shadowColor = fp.color;
      ctx.shadowBlur = 10;
      ctx.fillText(fp.text, fp.x, fp.y);
    }
    ctx.restore();
  }

  #drawTraffic(ctx, time, glowEnabled) {
    for (const obs of this.traffic) {
      const sway = obs.kind === "barrier" ? 0 : Math.sin(obs.phase) * 1.2;
      ctx.save();
      ctx.translate(obs.x + sway, obs.y);

      if (obs.kind === "barrier") {
        // Neon roadblock barrier with pulsing warning beacons
        ctx.fillStyle = "#161925";
        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-obs.w * 0.5, -obs.h * 0.5, obs.w, obs.h, 4);
        ctx.fill();
        ctx.stroke();

        // Hazard stripes
        ctx.fillStyle = "#ffb800";
        for (let sx = -16; sx <= 12; sx += 14) {
          ctx.fillRect(sx, -obs.h * 0.35, 7, obs.h * 0.7);
        }

        // Pulsing side beacons
        const pulse = 0.5 + 0.5 * Math.sin(time * 8 + obs.phase);
        ctx.fillStyle = obs.accent;
        ctx.globalAlpha = 0.5 + 0.5 * pulse;
        if (glowEnabled) {
          ctx.shadowColor = obs.accent;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.arc(-obs.w * 0.42, 0, 4, 0, Math.PI * 2);
        ctx.arc(obs.w * 0.42, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.kind === "rock") {
        // Jagged Desert Boulder Obstacle
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.beginPath();
        ctx.ellipse(3, 4, obs.w * 0.5, obs.h * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = obs.body;
        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-obs.w * 0.45, obs.h * 0.2);
        ctx.lineTo(-obs.w * 0.3, -obs.h * 0.45);
        ctx.lineTo(obs.w * 0.15, -obs.h * 0.48);
        ctx.lineTo(obs.w * 0.46, -obs.h * 0.05);
        ctx.lineTo(obs.w * 0.34, obs.h * 0.44);
        ctx.lineTo(-obs.w * 0.2, obs.h * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (obs.kind === "crack") {
        // Cracked Bridge Road Fissure Obstacle
        ctx.fillStyle = "#06080f";
        ctx.strokeStyle = "#ffb800";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-obs.w * 0.48, -obs.h * 0.2);
        ctx.lineTo(-obs.w * 0.15, -obs.h * 0.45);
        ctx.lineTo(obs.w * 0.2, -obs.h * 0.25);
        ctx.lineTo(obs.w * 0.48, obs.h * 0.1);
        ctx.lineTo(obs.w * 0.15, obs.h * 0.46);
        ctx.lineTo(-obs.w * 0.3, obs.h * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (obs.kind === "snowbank") {
        // Snow-Covered Drift Mound Obstacle
        ctx.fillStyle = "#b8e2ff";
        ctx.strokeStyle = "#66e3ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-obs.w * 0.5, -obs.h * 0.5, obs.w, obs.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-4, -4, obs.w * 0.34, obs.h * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.kind === "machinery") {
        // Level 14: Moving Factory Machinery / Sweeping Crusher Arm
        ctx.fillStyle = obs.body;
        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-obs.w * 0.5, -obs.h * 0.5, obs.w, obs.h, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffb800";
        for (let sx = -20; sx <= 16; sx += 12) {
          ctx.fillRect(sx, -obs.h * 0.35, 6, obs.h * 0.7);
        }
      } else if (obs.kind === "laser") {
        // Level 16-20: Pulsing Cyber Laser Barrier
        const beamPulse = 0.55 + 0.45 * Math.sin(time * 14 + obs.phase);
        ctx.fillStyle = "#161b2e";
        ctx.fillRect(-obs.w * 0.5, -8, 10, 16);
        ctx.fillRect(obs.w * 0.5 - 10, -8, 10, 16);

        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 4 * beamPulse;
        if (glowEnabled) {
          ctx.shadowColor = obs.accent;
          ctx.shadowBlur = 16;
        }
        ctx.beginPath();
        ctx.moveTo(-obs.w * 0.5 + 8, 0);
        ctx.lineTo(obs.w * 0.5 - 8, 0);
        ctx.stroke();
      } else if (obs.kind === "movingBarrier") {
        // Motorized Moving Barrier with caution stripes & warning lights
        ctx.fillStyle = obs.body;
        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-obs.w * 0.5, -obs.h * 0.5, obs.w, obs.h, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = obs.accent;
        for (let sx = -20; sx <= 14; sx += 12) {
          ctx.fillRect(sx, -obs.h * 0.32, 6, obs.h * 0.64);
        }
        const blink = 0.5 + 0.5 * Math.sin(time * 10 + obs.phase);
        ctx.fillStyle = `rgba(212, 168, 83, ${(0.45 + 0.55 * blink).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(-obs.w * 0.42, 0, 3.5, 0, Math.PI * 2);
        ctx.arc(obs.w * 0.42, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.kind === "roadblock") {
        // Construction Roadblock with Traffic Cones
        ctx.fillStyle = obs.body;
        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-obs.w * 0.5, -obs.h * 0.4, obs.w, obs.h * 0.8, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e2e8f0";
        for (let sx = -32; sx <= 26; sx += 16) {
          ctx.fillRect(sx, -obs.h * 0.28, 8, obs.h * 0.56);
        }
        for (const cx of [-obs.w * 0.44, 0, obs.w * 0.44]) {
          ctx.fillStyle = "#d95b26";
          ctx.beginPath();
          ctx.arc(cx, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Enemy Traffic Vehicle (Sedan, Muscle, Truck, Coupe)
        const w = obs.w;
        const h = obs.h;

        // Soft Multi-Layer Contact Shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
        ctx.beginPath();
        ctx.roundRect(-w * 0.58 + 4, -h * 0.46 + 5, w * 1.16, h * 1.0, 10);
        ctx.fill();
        ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
        ctx.fillRect(-w * 0.5, -h * 0.44 + 2, w, h * 0.92);

        // Tires
        ctx.fillStyle = "#07090f";
        ctx.fillRect(-w * 0.56, -h * 0.32, 6, 14);
        ctx.fillRect(w * 0.56 - 6, -h * 0.32, 6, 14);
        ctx.fillRect(-w * 0.56, h * 0.16, 6, 14);
        ctx.fillRect(w * 0.56 - 6, h * 0.16, 6, 14);

        // Vehicle Body
        ctx.fillStyle = obs.body;
        ctx.strokeStyle = obs.accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-w * 0.48, -h * 0.48, w * 0.96, h * 0.96, obs.kind === "truck" ? 4 : 8);
        ctx.fill();
        ctx.stroke();

        // Roof / Cargo differentiation
        if (obs.kind === "truck") {
          ctx.fillStyle = "#48546e";
          ctx.fillRect(-w * 0.38, -h * 0.12, w * 0.76, h * 0.52);
          ctx.fillStyle = "#091326";
          ctx.fillRect(-w * 0.34, -h * 0.36, w * 0.68, h * 0.16);
        } else {
          ctx.fillStyle = "#091326";
          ctx.fillRect(-w * 0.3, -h * 0.18, w * 0.6, h * 0.36);
          if (obs.kind === "muscle") {
            ctx.fillStyle = obs.accent;
            ctx.fillRect(-3, -h * 0.46, 6, h * 0.9);
          }
        }

        // Glowing Red Taillights
        ctx.fillStyle = "#ff2a55";
        if (glowEnabled) {
          ctx.shadowColor = "#ff2a55";
          ctx.shadowBlur = 10;
        }
        ctx.fillRect(-w * 0.38, h * 0.43, w * 0.24, 4);
        ctx.fillRect(w * 0.14, h * 0.43, w * 0.24, 4);

        // Level 6: Animated Forward Headlights on Night Traffic
        if (this.level.id === 6) {
          ctx.shadowBlur = 0;
          for (const hSide of [-1, 1]) {
            const hx = hSide * w * 0.28;
            const hGrad = ctx.createLinearGradient(hx, -h * 0.48, hx, -h * 1.85);
            hGrad.addColorStop(0, "rgba(190, 240, 255, 0.26)");
            hGrad.addColorStop(1, "rgba(190, 240, 255, 0)");
            ctx.fillStyle = hGrad;
            ctx.beginPath();
            ctx.moveTo(hx - 3, -h * 0.48);
            ctx.lineTo(hx + 3, -h * 0.48);
            ctx.lineTo(hx + 16, -h * 1.85);
            ctx.lineTo(hx - 16, -h * 1.85);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      ctx.restore();
    }
  }

  #drawTopDownCar(ctx, glowEnabled, time = 0) {
    // Invulnerability blink after collision
    if (this.player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
      return;
    }
    const w = this.player.width;
    const h = this.player.height;
    const c = this.car.colors;

    ctx.save();
    ctx.translate(this.player.x, 0);
    ctx.rotate(this.player.angle);

    // 1. Headlight Cones
    for (const side of [-1, 1]) {
      const hx = side * w * 0.3;
      const beam = ctx.createLinearGradient(hx, -h * 0.48, hx, -h * 2.2);
      beam.addColorStop(0, "rgba(220, 250, 255, 0.34)");
      beam.addColorStop(1, "rgba(220, 250, 255, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(hx - 4, -h * 0.48);
      ctx.lineTo(hx + 4, -h * 0.48);
      ctx.lineTo(hx + 24, -h * 2.2);
      ctx.lineTo(hx - 24, -h * 2.2);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Soft Multi-Layer Ground Shadow & Restrained Underglow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.roundRect(-w * 0.6 + 4, -h * 0.46 + 6, w * 1.2, h * 1.02, 12);
    ctx.fill();
    if (glowEnabled) {
      ctx.shadowColor = c.accent;
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
    ctx.fillRect(-w * 0.5, -h * 0.44, w, h * 0.92);
    ctx.shadowBlur = 0;

    // 3. Wheels (front wheels visibly turn with steering) & Side Mirrors
    ctx.fillStyle = "#07090f";
    const frontSteer = (this.player.steerInput || 0) * 0.25;
    for (const side of [-1, 1]) {
      const fx = side * w * 0.49;
      const fy = -h * 0.26;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(frontSteer);
      ctx.fillRect(-3.5, -8, 7, 16);
      ctx.restore();
    }
    ctx.fillRect(-w * 0.56, h * 0.16, 7, 16);
    ctx.fillRect(w * 0.56 - 7, h * 0.16, 7, 16);

    ctx.fillStyle = c.bodyTop;
    ctx.fillRect(-w * 0.58, -h * 0.14, 6, 8);
    ctx.fillRect(w * 0.52, -h * 0.14, 6, 8);

    // 4. Car Body
    const bodyGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    bodyGrad.addColorStop(0, c.bodyTop);
    bodyGrad.addColorStop(0.5, c.bodyMid);
    bodyGrad.addColorStop(1, c.bodyDark);
    ctx.fillStyle = bodyGrad;

    ctx.beginPath();
    ctx.moveTo(-w * 0.36, -h * 0.48);
    ctx.lineTo(w * 0.36, -h * 0.48);
    ctx.lineTo(w * 0.48, -h * 0.18);
    ctx.lineTo(w * 0.48, h * 0.42);
    ctx.lineTo(w * 0.36, h * 0.48);
    ctx.lineTo(-w * 0.36, h * 0.48);
    ctx.lineTo(-w * 0.48, h * 0.42);
    ctx.lineTo(-w * 0.48, -h * 0.18);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 5. Racing Stripe & Hood Vents
    ctx.fillStyle = c.stripeA;
    ctx.fillRect(-4, -h * 0.46, 8, h * 0.9);
    ctx.fillStyle = "rgba(5, 7, 13, 0.72)";
    ctx.fillRect(-w * 0.28, -h * 0.34, 6, 10);
    ctx.fillRect(w * 0.28 - 6, -h * 0.34, 6, 10);

    // 6. Cockpit Windshield & Roof
    ctx.fillStyle = "#091326";
    ctx.fillRect(-w * 0.28, -h * 0.18, w * 0.56, h * 0.38);
    ctx.fillStyle = "rgba(210, 230, 250, 0.24)";
    ctx.fillRect(-w * 0.22, -h * 0.15, w * 0.44, h * 0.11);

    // 7. Rear Spoiler, Brake Flare & Reverse Lights
    ctx.fillStyle = "#0c111f";
    ctx.fillRect(-w * 0.46, h * 0.36, w * 0.92, 7);

    const isBraking = this.input.down && this.player.speed > 0;
    const isReversing = this.player.speed < -5;
    ctx.fillStyle = isBraking ? "#ff3b5c" : c.taillight;
    if (glowEnabled) {
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = isBraking ? 14 : 6;
    }
    ctx.fillRect(-w * 0.4, h * 0.44, w * 0.25, 4);
    ctx.fillRect(w * 0.15, h * 0.44, w * 0.25, 4);

    if (isReversing) {
      ctx.fillStyle = "#f8fafc";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 8;
      ctx.fillRect(-w * 0.12, h * 0.44, w * 0.09, 4);
      ctx.fillRect(w * 0.03, h * 0.44, w * 0.09, 4);
    }

    // 8. Blue Afterburner Nitro Flames Behind Car
    if (this.player.nitroIntensity > 0.05) {
      const ni = this.player.nitroIntensity;
      for (const side of [-1, 1]) {
        const fx = side * w * 0.24;
        const flicker = 0.82 + 0.35 * Math.sin(time * 48 + side * 2);
        const flameLen = (26 + 34 * ni) * flicker;

        const flameGrad = ctx.createLinearGradient(fx, h * 0.48, fx, h * 0.48 + flameLen);
        flameGrad.addColorStop(0, "#ffffff");
        flameGrad.addColorStop(0.35, "#00f0ff");
        flameGrad.addColorStop(1, "rgba(0, 102, 255, 0)");

        ctx.fillStyle = flameGrad;
        if (glowEnabled) {
          ctx.shadowColor = "#00f0ff";
          ctx.shadowBlur = 18;
        }
        ctx.beginPath();
        ctx.moveTo(fx - 6 * ni, h * 0.47);
        ctx.lineTo(fx + 6 * ni, h * 0.47);
        ctx.lineTo(fx, h * 0.47 + flameLen);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

/**
 * Main application coordinator for Phase 2, Phase 3, Phase 4 & Phase 5.
 */
class FuelRushApp {
  constructor() {
    this.canvasManager = new CanvasManager(CONFIG.canvasId);
    this.sound = new SoundEngine();
    this.roadScene = new NeonRoadScene();
    this.garageScene = new GarageScene();
    this.worldBgRenderer = new WorldBackgroundRenderer();
    this.racingScene = new RacingScene(this.sound);
    this.carRenderer = new HeroCarRenderer();

    this.menuOverlay = document.getElementById("ui-overlay");
    this.garageOverlay = document.getElementById("garage-overlay");
    this.levelOverlay = document.getElementById("level-overlay");
    this.raceOverlay = document.getElementById("race-overlay");
    this.resolutionEl = document.getElementById(CONFIG.resolutionLabelId);
    this.dprEl = document.getElementById(CONFIG.dprLabelId);
    this.fpsEl = document.getElementById(CONFIG.fpsLabelId);

    this.settingsModal = document.getElementById("modal-settings");
    this.exitModal = document.getElementById("modal-exit");
    this.victoryModal = document.getElementById("modal-victory");
    this.gameOverModal = document.getElementById("modal-gameover");
    this.creditsModal = document.getElementById("modal-credits");
    this.confettiCanvas = document.getElementById("confetti-canvas");
    this.victoryBanner = document.getElementById("victory-banner");
    this.confettiRaf = null;
    this.confettiBannerTimer = null;
    this.toastEl = document.getElementById("arcade-toast");
    this.tutorialTimer = null;

    const savedCarIdx = this.#loadSavedCarIndex();
    const highestUnlocked = this.#loadHighestUnlockedLevel();
    const savedLevelId = this.#loadSavedLevelId(highestUnlocked);
    const savedWorldIdx = Math.max(0, WORLD_DATA.findIndex((w) => w.levels.some((l) => l.id === savedLevelId)));

    this.state = {
      screen: "menu", // "menu" | "garage" | "levels"
      glowEnabled: true,
      speedMultiplier: 1,
      standby: false,
      savedCarIndex: savedCarIdx,
      browsingCarIndex: savedCarIdx,
      selectedCar: CAR_ROSTER[savedCarIdx],
      highestUnlockedLevel: highestUnlocked,
      activeWorldIndex: savedWorldIdx,
      selectedLevelId: savedLevelId,
    };

    // Smooth car switching transition state
    this.switchAnim = {
      active: false,
      progress: 1,
      direction: 1,
      fromIndex: savedCarIdx,
    };

    this.lastTime = performance.now();
    this.fpsFrames = 0;
    this.fpsTimer = 0;
    this.toastTimer = null;
    this.tutorialTimer = null;
    this.victoryTimer = null;
    this.introTimer = null;
    this.hintTimer = null;
    this.navTimer = null;

    // Smoothly interpolated HUD display values
    this.hudDisplay = {
      speed: 0,
      score: 0,
      fuel: 80,
      nitro: 100,
    };

    window.FUEL_RUSH_SELECTED_CAR = this.state.selectedCar;
    window.FUEL_RUSH_UNLOCK_NEXT = () => this.#unlockNextLevel();

    this.racingScene.onFinish = (result) => this.#handleLevelComplete(result);
    this.racingScene.onGameOver = (result) => this.#handleGameOver(result);

    this.#buildCarDots();
    this.#buildWorldTabs();
    this.#bindEvents();
    this.#handleResize();
    this.#syncGarageUI();
    this.#syncLevelUI();
    requestAnimationFrame((t) => this.#loop(t));
  }

  #loadHighestUnlockedLevel() {
    try {
      const val = parseInt(localStorage.getItem(STORAGE_KEY_UNLOCKED) || "1", 10);
      if (Number.isFinite(val) && val >= 1 && val <= 20) return val;
    } catch {
      // Ignore storage restrictions
    }
    return 1;
  }

  #loadSavedLevelId(highestUnlocked) {
    try {
      const val = parseInt(localStorage.getItem(STORAGE_KEY_LEVEL) || "1", 10);
      if (Number.isFinite(val) && val >= 1 && val <= highestUnlocked) return val;
    } catch {
      // Ignore storage restrictions
    }
    return 1;
  }

  #saveSelectedLevel(levelId) {
    this.state.selectedLevelId = levelId;
    try {
      localStorage.setItem(STORAGE_KEY_LEVEL, String(levelId));
    } catch {
      // Ignore storage restrictions
    }
  }

  #unlockNextLevel() {
    if (this.state.highestUnlockedLevel < 20) {
      this.state.highestUnlockedLevel += 1;
      try {
        localStorage.setItem(STORAGE_KEY_UNLOCKED, String(this.state.highestUnlockedLevel));
      } catch {
        // Ignore storage restrictions
      }
      this.#buildWorldTabs();
      this.#syncLevelUI();
    }
  }

  #loadSavedCarIndex() {
    try {
      const savedId = localStorage.getItem(STORAGE_KEY_CAR);
      if (savedId) {
        const idx = CAR_ROSTER.findIndex((c) => c.id === savedId);
        if (idx !== -1) return idx;
      }
    } catch {
      // Ignore storage restrictions
    }
    return 0;
  }

  #saveSelectedCar(index) {
    this.state.savedCarIndex = index;
    this.state.selectedCar = CAR_ROSTER[index];
    window.FUEL_RUSH_SELECTED_CAR = this.state.selectedCar;
    try {
      localStorage.setItem(STORAGE_KEY_CAR, this.state.selectedCar.id);
    } catch {
      // Ignore storage restrictions
    }
  }

  #buildCarDots() {
    const dotsWrap = document.getElementById("car-dots");
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    CAR_ROSTER.forEach((car, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "car-dot";
      dot.setAttribute("aria-label", `Select ${car.name}`);
      dot.addEventListener("click", () => {
        if (idx === this.state.browsingCarIndex) return;
        const dir = idx > this.state.browsingCarIndex ? 1 : -1;
        this.#switchCarTo(idx, dir);
      });
      dotsWrap.appendChild(dot);
    });
  }

  #bindEvents() {
    window.addEventListener("resize", () => this.#handleResize());

    // Main Menu Buttons
    document.querySelectorAll(".arcade-btn").forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound.playHover());
      btn.addEventListener("focus", () => this.sound.playHover());
      btn.addEventListener("click", () => this.#handleMenuAction(btn.dataset.action));
    });

    // Garage Navigation
    document.getElementById("btn-garage-back")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#setScreen("menu");
    });

    document.getElementById("btn-car-prev")?.addEventListener("click", () => {
      const nextIdx = (this.state.browsingCarIndex - 1 + CAR_ROSTER.length) % CAR_ROSTER.length;
      this.#switchCarTo(nextIdx, -1);
    });

    document.getElementById("btn-car-next")?.addEventListener("click", () => {
      const nextIdx = (this.state.browsingCarIndex + 1) % CAR_ROSTER.length;
      this.#switchCarTo(nextIdx, 1);
    });

    document.getElementById("btn-select-car")?.addEventListener("click", () => {
      this.#saveSelectedCar(this.state.browsingCarIndex);
      this.sound.playIgnition();
      this.#syncGarageUI();
      this.#syncLevelUI();
      this.#setScreen("levels");
      this.#showToast(`${this.state.selectedCar.name} SELECTED — CHOOSE YOUR CIRCUIT`);
    });

    // Level Selection Navigation
    document.getElementById("btn-level-back")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#setScreen("garage");
    });

    document.getElementById("btn-level-play")?.addEventListener("click", () => {
      const level = this.#findLevelById(this.state.selectedLevelId);
      const world = WORLD_DATA[this.state.activeWorldIndex];
      if (!level || level.id > this.state.highestUnlockedLevel) {
        this.sound.playClick();
        this.#showToast("LEVEL LOCKED — COMPLETE PREVIOUS LEVEL FIRST");
        return;
      }
      this.#saveSelectedLevel(level.id);
      this.sound.playIgnition();
      window.FUEL_RUSH_SESSION = {
        car: this.state.selectedCar,
        world,
        level,
      };
      this.#startRace(this.state.selectedCar, world, level);
    });

    // Racing HUD Exit, Previous Level & Multi-Touch Controls
    document.getElementById("btn-race-exit")?.addEventListener("click", () => {
      this.sound.playClick();
      this.racingScene.clearInput();
      this.#setScreen("levels");
    });

    document.getElementById("btn-race-prev")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#navigateToLevel(this.racingScene.level.id - 1);
    });

    const bindTouchControl = (btnId, key) => {
      const el = document.getElementById(btnId);
      if (!el) return;
      const setOn = (e) => {
        e.preventDefault();
        if (this.racingScene.gameOver || this.racingScene.paused || this.racingScene.finished) return;
        if (typeof el.setPointerCapture === "function" && e.pointerId !== undefined) {
          try {
            el.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture errors on synthetic events
          }
        }
        this.racingScene.input[key] = true;
        el.classList.add("is-pressed");
      };
      const setOff = () => {
        this.racingScene.input[key] = false;
        el.classList.remove("is-pressed");
      };
      el.addEventListener("pointerdown", setOn);
      el.addEventListener("pointerup", setOff);
      el.addEventListener("pointercancel", setOff);
      el.addEventListener("lostpointercapture", setOff);
      el.addEventListener("contextmenu", (e) => e.preventDefault());
    };
    bindTouchControl("touch-gas", "up");
    bindTouchControl("touch-brake", "down");
    bindTouchControl("touch-reverse", "reverse");
    bindTouchControl("touch-drift", "drift");

    const wheelEl = document.getElementById("touch-wheel");
    if (wheelEl) {
      const wheelRing = wheelEl.querySelector?.(".virtual-wheel__ring");
      let activeWheelPointer = null;
      let wheelStartX = 0;

      const setWheelSteer = (steerVal) => {
        const clamped = Math.max(-1, Math.min(1, steerVal));
        this.racingScene.input.wheelSteer = clamped;
        if (wheelRing) {
          wheelRing.style.transform = `rotate(${(clamped * 75).toFixed(1)}deg)`;
        }
        wheelEl.setAttribute?.("aria-valuenow", String(Math.round(clamped * 100)));
      };

      const resetWheel = () => {
        activeWheelPointer = null;
        wheelEl.classList.remove("is-dragging");
        setWheelSteer(0);
      };

      wheelEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (this.racingScene.gameOver || this.racingScene.paused || this.racingScene.finished) return;
        activeWheelPointer = e.pointerId;
        wheelStartX = e.clientX;
        wheelEl.classList.add("is-dragging");
        if (typeof wheelEl.setPointerCapture === "function" && e.pointerId !== undefined) {
          try {
            wheelEl.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture errors on synthetic events
          }
        }
      });

      wheelEl.addEventListener("pointermove", (e) => {
        if (activeWheelPointer === null || e.pointerId !== activeWheelPointer) return;
        if (this.racingScene.gameOver || this.racingScene.paused || this.racingScene.finished) {
          resetWheel();
          return;
        }
        e.preventDefault();
        const rawNorm = (e.clientX - wheelStartX) / 54;
        const clamped = Math.max(-1, Math.min(1, rawNorm));
        const steer = Math.abs(clamped) < 0.06 ? 0 : clamped;
        setWheelSteer(steer);
      });

      wheelEl.addEventListener("pointerup", resetWheel);
      wheelEl.addEventListener("pointercancel", resetWheel);
      wheelEl.addEventListener("lostpointercapture", resetWheel);
      wheelEl.addEventListener("contextmenu", (e) => e.preventDefault());
    }

    document.getElementById("btn-nitro")?.addEventListener("click", () => {
      this.racingScene.activateNitro();
    });

    document.getElementById("touch-nitro")?.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.racingScene.activateNitro();
    });

    window.addEventListener("blur", () => this.racingScene.clearInput());

    // Keyboard navigation & Racing controls
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.#closeModals();
      } else if (this.state.screen === "garage") {
        if (e.key === "ArrowLeft") {
          const prevIdx = (this.state.browsingCarIndex - 1 + CAR_ROSTER.length) % CAR_ROSTER.length;
          this.#switchCarTo(prevIdx, -1);
        } else if (e.key === "ArrowRight") {
          const nextIdx = (this.state.browsingCarIndex + 1) % CAR_ROSTER.length;
          this.#switchCarTo(nextIdx, 1);
        }
      } else if (this.state.screen === "race") {
        if (this.racingScene.gameOver || this.racingScene.paused || this.racingScene.finished) return;
        const k = e.key.toLowerCase();
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
          e.preventDefault();
        }
        if (e.key === "ArrowLeft" || k === "a") this.racingScene.input.left = true;
        if (e.key === "ArrowRight" || k === "d") this.racingScene.input.right = true;
        if (e.key === "ArrowUp" || k === "w") this.racingScene.input.up = true;
        if (e.key === "ArrowDown" || k === "s" || k === "b") this.racingScene.input.down = true;
        if (k === "r") this.racingScene.input.reverse = true;
        if (e.key === " " || e.key === "Shift" || k === "h") this.racingScene.input.drift = true;
        if (k === "n" || k === "e") this.racingScene.activateNitro();
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (e.key === "ArrowLeft" || k === "a") this.racingScene.input.left = false;
      if (e.key === "ArrowRight" || k === "d") this.racingScene.input.right = false;
      if (e.key === "ArrowUp" || k === "w") this.racingScene.input.up = false;
      if (e.key === "ArrowDown" || k === "s" || k === "b") this.racingScene.input.down = false;
      if (k === "r") this.racingScene.input.reverse = false;
      if (e.key === " " || e.key === "Shift" || k === "h") this.racingScene.input.drift = false;
    });

    // Modal close triggers
    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => {
        this.sound.playClick();
        this.#closeModals();
      });
    });

    // Settings controls
    document.getElementById("toggle-sfx")?.addEventListener("change", (e) => {
      this.sound.enabled = e.target.checked;
      if (this.sound.enabled) this.sound.playClick();
    });

    document.getElementById("toggle-music")?.addEventListener("change", (e) => {
      this.sound.setMusicEnabled(e.target.checked);
      this.sound.playClick();
    });

    document.getElementById("toggle-glow")?.addEventListener("change", (e) => {
      this.state.glowEnabled = e.target.checked;
      this.sound.playClick();
    });

    document.getElementById("select-speed")?.addEventListener("change", (e) => {
      this.state.speedMultiplier = parseFloat(e.target.value) || 1;
      this.sound.playClick();
    });

    // Exit confirmation
    document.getElementById("btn-confirm-exit")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#closeModals();
      this.state.standby = !this.state.standby;
      this.state.speedMultiplier = this.state.standby ? 0.2 : 1;
      this.#showToast(
        this.state.standby ? "CABINET IN STANDBY MODE — PRESS PLAY TO RESUME" : "SYSTEM ONLINE"
      );
    });

    // Victory Modal Navigation
    document.getElementById("btn-victory-prev")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#closeModals();
      this.#navigateToLevel(this.racingScene.level.id - 1);
    });

    document.getElementById("btn-victory-levels")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#closeModals();
      this.racingScene.clearInput();
      this.#setScreen("levels");
    });

    document.getElementById("btn-victory-next")?.addEventListener("click", () => {
      this.sound.playIgnition();
      this.#closeModals();
      this.#navigateToLevel(this.racingScene.level.id + 1);
    });

    // Game Over Modal Navigation (Retry Same Level / Level Select)
    document.getElementById("btn-gameover-retry")?.addEventListener("click", () => {
      this.sound.playIgnition();
      this.#closeModals();
      this.#navigateToLevel(this.racingScene.level.id);
    });

    document.getElementById("btn-gameover-levels")?.addEventListener("click", () => {
      this.sound.playClick();
      this.#closeModals();
      this.racingScene.clearInput();
      this.#setScreen("levels");
    });
  }

  #handleMenuAction(action) {
    if (action === "play") {
      this.sound.playIgnition();
      this.state.standby = false;
      this.state.speedMultiplier = parseFloat(document.getElementById("select-speed")?.value || "1");
      this.state.browsingCarIndex = this.state.savedCarIndex;
      this.#syncGarageUI();
      this.#setScreen("garage");
    } else if (action === "settings") {
      this.sound.playClick();
      if (this.settingsModal) this.settingsModal.hidden = false;
    } else if (action === "exit") {
      this.sound.playClick();
      if (this.exitModal) this.exitModal.hidden = false;
    }
  }

  #setScreen(screen) {
    const curtain = document.getElementById("screen-transition");
    const apply = () => {
      this.state.screen = screen;
      if (this.menuOverlay) this.menuOverlay.hidden = screen !== "menu";
      if (this.garageOverlay) this.garageOverlay.hidden = screen !== "garage";
      if (this.levelOverlay) this.levelOverlay.hidden = screen !== "levels";
      if (this.raceOverlay) this.raceOverlay.hidden = screen !== "race";
      if (screen !== "race") {
        clearTimeout(this.tutorialTimer);
        clearTimeout(this.victoryTimer);
        clearTimeout(this.introTimer);
        clearTimeout(this.hintTimer);
        this.#stopGoldenConfetti();
        this.racingScene.paused = true;
        const intro = document.getElementById("level-intro");
        if (intro) intro.hidden = true;
      }
    };

    if (curtain && this.state.screen !== screen) {
      curtain.classList.add("is-active");
      setTimeout(() => {
        apply();
        curtain.classList.remove("is-active");
      }, 150);
    } else {
      apply();
    }
  }

  #navigateToLevel(levelId) {
    if (levelId < 1 || levelId > 20) return false;
    if (levelId > this.state.highestUnlockedLevel) {
      this.#showToast("LEVEL LOCKED — COMPLETE PREVIOUS LEVEL FIRST");
      return false;
    }

    const targetLevel = this.#findLevelById(levelId);
    const targetWorldIdx = Math.max(0, WORLD_DATA.findIndex((w) => w.levels.some((l) => l.id === levelId)));
    this.state.activeWorldIndex = targetWorldIdx;
    this.#saveSelectedLevel(levelId);
    this.#syncLevelUI();

    const curtain = document.getElementById("screen-transition");
    clearTimeout(this.navTimer);
    if (curtain && this.state.screen === "race") {
      curtain.classList.add("is-active");
      this.navTimer = setTimeout(() => {
        this.#startRace(this.state.selectedCar, WORLD_DATA[targetWorldIdx], targetLevel);
        curtain.classList.remove("is-active");
      }, 160);
    } else {
      this.#startRace(this.state.selectedCar, WORLD_DATA[targetWorldIdx], targetLevel);
    }
    return true;
  }

  #startRace(car, world, level) {
    if (!level || level.id > this.state.highestUnlockedLevel) {
      this.#showToast("LEVEL LOCKED — COMPLETE PREVIOUS LEVEL FIRST");
      return;
    }
    this.racingScene.reset(car, world, level);
    const racePrevBtn = document.getElementById("btn-race-prev");
    if (racePrevBtn) racePrevBtn.hidden = level.id <= 1;
    this.hudDisplay = {
      speed: this.racingScene.player.speed * 0.42,
      score: 0,
      fuel: this.racingScene.player.fuel,
      nitro: this.racingScene.player.nitro,
    };
    if (this.raceOverlay) {
      this.raceOverlay.style.setProperty("--race-accent", world.accent);
      this.raceOverlay.style.setProperty("--race-glow", world.glow);
    }
    const worldEl = document.getElementById("race-world-label");
    const levelEl = document.getElementById("race-level-label");
    const carEl = document.getElementById("race-car-label");
    if (worldEl) worldEl.textContent = world.name;
    if (levelEl) levelEl.textContent = `LVL ${String(level.id).padStart(2, "0")} // ${level.name}`;
    if (carEl) carEl.textContent = car.name;

    const hintEl = document.getElementById("race-controls-hint");
    clearTimeout(this.hintTimer);
    if (hintEl) {
      hintEl.classList.remove("is-faded");
      this.hintTimer = setTimeout(() => hintEl.classList.add("is-faded"), 4200);
    }

    // Level 1: Beginner Tutorial Instructions
    const tutBanner = document.getElementById("tutorial-banner");
    const tutText = document.getElementById("tutorial-text");
    clearTimeout(this.tutorialTimer);
    if (tutBanner && tutText) {
      if (level.id === 1) {
        const tips = [
          "1/3 • USE ← → OR A / D TO STEER SMOOTHLY",
          "2/3 • COLLECT GLOWING FUEL CANISTERS TO STAY FUELED",
          "3/3 • TAKE THE CYAN SIDE ROUTE FOR 2X FUEL & BONUS POINTS!",
        ];
        tutText.textContent = tips[0];
        tutBanner.hidden = false;
        this.tutorialTimer = setTimeout(() => {
          tutText.textContent = tips[1];
          this.tutorialTimer = setTimeout(() => {
            tutText.textContent = tips[2];
            this.tutorialTimer = setTimeout(() => {
              tutBanner.hidden = true;
            }, 3800);
          }, 3500);
        }, 3500);
      } else {
        tutBanner.hidden = true;
      }
    }

    this.sound.startMusic();
    this.#setScreen("race");

    // Phase 24: Unique Level Intro Animation
    const introEl = document.getElementById("level-intro");
    const introKicker = document.getElementById("intro-kicker");
    const introTitle = document.getElementById("intro-title");
    const introGo = document.getElementById("intro-go");
    if (introEl && introKicker && introTitle && introGo) {
      const cfg = LEVEL_CONFIGS[level.id];
      introKicker.textContent = `WORLD 0${world.number} // LEVEL ${String(level.id).padStart(2, "0")}`;
      introTitle.textContent = level.name;
      introGo.textContent = level.id === 20 ? "GRAND FINALE!" : cfg ? cfg.challenge : "IGNITE!";
      introEl.hidden = false;
      introEl.style.animation = "none";
      void introEl.offsetWidth;
      introEl.style.animation = "";
      clearTimeout(this.introTimer);
      this.introTimer = setTimeout(() => {
        introEl.hidden = true;
      }, 1850);
    }
  }

  #handleLevelComplete({ time, score, level }) {
    // Automatically save completed level progress without skipping levels
    if (level.id >= this.state.highestUnlockedLevel && level.id < 20) {
      this.#unlockNextLevel();
    }

    const mins = String(Math.floor(time / 60)).padStart(2, "0");
    const secs = String(Math.floor(time % 60)).padStart(2, "0");
    const tenths = Math.floor((time % 1) * 10);

    const kickerEl = document.getElementById("victory-kicker");
    const titleEl = document.getElementById("victory-title");
    const msgEl = document.getElementById("victory-msg");
    const timeEl = document.getElementById("victory-time");
    const scoreEl = document.getElementById("victory-score");
    const prevBtn = document.getElementById("btn-victory-prev");
    const nextBtn = document.getElementById("btn-victory-next");
    if (kickerEl) {
      kickerEl.textContent =
        level.id === 20
          ? "FINAL VICTORY • ALL 20 LEVELS COMPLETE"
          : `LEVEL ${String(level.id).padStart(2, "0")} • ${level.name} COMPLETE`;
    }
    if (titleEl) titleEl.textContent = level.id === 20 ? "ULTIMATE FUEL RUSH CHAMPION!" : "LEVEL COMPLETED!";
    if (msgEl) {
      msgEl.textContent =
        level.id === 20
          ? "You conquered all 20 circuits across all 4 worlds of FUEL RUSH!"
          : "Progress saved! Press NEXT LEVEL when you're ready to race.";
    }
    if (timeEl) timeEl.textContent = `${mins}:${secs}.${tenths}`;
    if (scoreEl) scoreEl.textContent = String(score);
    if (prevBtn) prevBtn.hidden = level.id <= 1;
    if (nextBtn) nextBtn.hidden = level.id >= 20;

    // Trigger immediate golden confetti celebration & center LEVEL COMPLETED banner
    this.#startGoldenConfetti(level);

    // Show short on-track victory animation before displaying the Victory modal
    clearTimeout(this.victoryTimer);
    this.victoryTimer = setTimeout(() => {
      if (this.state.screen === "race" && this.victoryModal) {
        this.victoryModal.hidden = false;
      }
    }, 850);
  }

  #startGoldenConfetti(level) {
    this.#stopGoldenConfetti();

    // Animated center banner
    if (this.victoryBanner) {
      const bannerKicker = document.getElementById("victory-banner-kicker");
      const bannerTitle = document.getElementById("victory-banner-title");
      if (bannerKicker) {
        bannerKicker.textContent =
          level.id === 20 ? "ALL 20 CIRCUITS CONQUERED" : `LEVEL ${String(level.id).padStart(2, "0")} CLEARED`;
      }
      if (bannerTitle) {
        bannerTitle.textContent = level.id === 20 ? "FINAL VICTORY!" : "LEVEL COMPLETED!";
      }
      this.victoryBanner.hidden = false;
      this.victoryBanner.style.animation = "none";
      void this.victoryBanner.offsetWidth;
      this.victoryBanner.style.animation = "";
      this.confettiBannerTimer = setTimeout(() => {
        if (this.victoryBanner) this.victoryBanner.hidden = true;
      }, 1350);
    }

    const canvas = this.confettiCanvas;
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth || 390;
    const height = window.innerHeight || 844;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isFinalVictory = level && level.id === 20;
    const goldPalette = [
      "#FFF8DC",
      "#FCE38A",
      "#F6C445",
      "#E5AA32",
      "#D49422",
      "#B8860B",
      "#FFE680",
    ];
    const diwaliPalette = [
      "#FFD700",
      "#FF3B6B",
      "#34D399",
      "#38BDF8",
      "#C084FC",
      "#FB923C",
      "#F472B6",
      "#FFF3B0",
    ];
    const confettiPalette = isFinalVictory ? [...goldPalette, "#FF4D79", "#38BDF8", "#34D399", "#C084FC"] : goldPalette;
    const shapes = ["rect", "ribbon", "diamond", "circle"];
    const pieces = [];
    const burstCount = width < 600 ? 75 : 95;
    const fallCount = width < 600 ? 115 : 145;
    const cx = width * 0.5;
    const cy = height * 0.44;

    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 170 + Math.random() * 440;
      pieces.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        gravity: 340 + Math.random() * 140,
        drag: 0.985,
        w: 5 + Math.random() * 6,
        h: 7 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 9,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 4 + Math.random() * 7,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 18 + Math.random() * 34,
        color: confettiPalette[i % confettiPalette.length],
        shape: shapes[i % shapes.length],
        shimmer: Math.random() > 0.45,
        recycle: false,
      });
    }

    for (let i = 0; i < fallCount; i++) {
      pieces.push({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.45,
        vx: (Math.random() - 0.5) * 55,
        vy: 150 + Math.random() * 230,
        gravity: 55 + Math.random() * 45,
        drag: 0.996,
        w: 4.5 + Math.random() * 6.5,
        h: 6 + Math.random() * 10,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 7,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 3.5 + Math.random() * 6.5,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 22 + Math.random() * 40,
        color: confettiPalette[(i + 2) % confettiPalette.length],
        shape: shapes[(i + 1) % shapes.length],
        shimmer: Math.random() > 0.35,
        recycle: isFinalVictory,
      });
    }

    const sparkles = [];
    const sparkleCount = width < 600 ? 34 : 50;
    for (let i = 0; i < sparkleCount; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        size: 3 + Math.random() * 5,
        phase: Math.random() * Math.PI * 2,
        speed: 4 + Math.random() * 6,
        vy: 20 + Math.random() * 45,
      });
    }

    // Diwali Final Victory: Rockets, Aerial Fireworks & Flower-Pot Fountains (Busvanam)
    const rockets = [];
    const fireworkParticles = [];
    const fireworkRings = [];
    const fountainSparks = [];
    const busvanams = isFinalVictory
      ? (width < 600 ? [0.12, 0.88] : [0.09, 0.23, 0.77, 0.91]).map((rx) => ({
          x: width * rx,
          y: height - 8,
          phase: Math.random() * Math.PI * 2,
        }))
      : [];

    const spawnRocket = () => {
      const c1 = diwaliPalette[Math.floor(Math.random() * diwaliPalette.length)];
      const c2 = diwaliPalette[Math.floor(Math.random() * diwaliPalette.length)];
      const patterns = ["chrysanthemum", "ring", "willow", "starburst"];
      rockets.push({
        x: width * (0.08 + Math.random() * 0.84),
        y: height + 12,
        vx: (Math.random() - 0.5) * 95,
        vy: -(540 + Math.random() * 230),
        targetY: height * (0.12 + Math.random() * 0.32),
        color: c1,
        accent: c2,
        pattern: patterns[Math.floor(Math.random() * patterns.length)],
        trail: [],
      });
    };

    const explodeRocket = (r) => {
      fireworkRings.push({ x: r.x, y: r.y, radius: 6, maxRadius: 58 + Math.random() * 34, color: r.color, life: 1 });
      const count = width < 600 ? 36 : 54;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        let speed = 130 + Math.random() * 210;
        let gravity = 165;
        let drag = 0.965;
        let decay = 0.72 + Math.random() * 0.35;
        if (r.pattern === "ring") {
          speed = i % 2 === 0 ? 225 : 135;
        } else if (r.pattern === "willow") {
          speed = 95 + Math.random() * 145;
          gravity = 230;
          decay = 0.55 + Math.random() * 0.25;
        } else if (r.pattern === "starburst") {
          speed = 160 + (i % 3) * 75;
        }
        fireworkParticles.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity,
          drag,
          color: r.pattern === "willow" ? "#FFD966" : i % 3 === 0 ? r.accent : r.color,
          size: 2.2 + Math.random() * 2.4,
          life: 1,
          decay,
          twinkle: r.pattern === "starburst" || Math.random() > 0.6,
        });
      }
      if (fireworkParticles.length > 420) {
        fireworkParticles.splice(0, fireworkParticles.length - 420);
      }
    };

    let rocketCooldown = 0;
    if (isFinalVictory) {
      for (let i = 0; i < 4; i++) spawnRocket();
      rocketCooldown = 0.35;
    }

    const durationMs = isFinalVictory ? Infinity : 3800;
    const fadeStartMs = 2300;
    const startTime = performance.now();
    let prevTime = startTime;

    const tick = (now) => {
      const elapsed = now - startTime;
      if (elapsed >= durationMs) {
        this.#stopGoldenConfetti();
        return;
      }
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      const globalAlpha = isFinalVictory
        ? 1
        : elapsed < fadeStartMs
          ? 1
          : Math.max(0, 1 - (elapsed - fadeStartMs) / (durationMs - fadeStartMs));

      ctx.clearRect(0, 0, width, height);

      // Subtle golden light aura at center
      const auraAlpha = isFinalVictory
        ? 0.2 + 0.06 * Math.sin(elapsed * 0.003)
        : globalAlpha * (elapsed < 700 ? (elapsed / 700) * 0.28 : 0.28 * Math.max(0, 1 - (elapsed - 700) / 1800));
      if (auraAlpha > 0.01) {
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.48);
        grad.addColorStop(0, `rgba(255, 232, 145, ${auraAlpha})`);
        grad.addColorStop(0.45, `rgba(229, 170, 50, ${auraAlpha * 0.45})`);
        grad.addColorStop(1, "rgba(212, 168, 83, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      if (isFinalVictory) {
        // Continuous rocket launches
        rocketCooldown -= dt;
        if (rocketCooldown <= 0) {
          spawnRocket();
          if (Math.random() > 0.55) spawnRocket();
          rocketCooldown = 0.36 + Math.random() * 0.38;
        }

        // Update & draw Busvanam (flower-pot fountains) along the bottom
        for (const bv of busvanams) {
          bv.phase += dt * 12;
          const potGrad = ctx.createRadialGradient(bv.x, bv.y, 2, bv.x, bv.y - 14, 34);
          potGrad.addColorStop(0, "rgba(255, 240, 165, 0.9)");
          potGrad.addColorStop(0.45, "rgba(251, 146, 60, 0.45)");
          potGrad.addColorStop(1, "rgba(251, 146, 60, 0)");
          ctx.fillStyle = potGrad;
          ctx.beginPath();
          ctx.arc(bv.x, bv.y - 8, 34, 0, Math.PI * 2);
          ctx.fill();

          // Cone body
          ctx.fillStyle = "#D49422";
          ctx.beginPath();
          ctx.moveTo(bv.x - 10, bv.y);
          ctx.lineTo(bv.x + 10, bv.y);
          ctx.lineTo(bv.x + 4, bv.y - 16);
          ctx.lineTo(bv.x - 4, bv.y - 16);
          ctx.closePath();
          ctx.fill();

          const emitCount = width < 600 ? 2 : 3;
          for (let k = 0; k < emitCount; k++) {
            const spread = (Math.random() - 0.5) * 0.54;
            const spd = 250 + Math.random() * 260;
            fountainSparks.push({
              x: bv.x + (Math.random() - 0.5) * 5,
              y: bv.y - 16,
              vx: Math.sin(spread) * spd,
              vy: -Math.cos(spread) * spd,
              gravity: 370,
              color: diwaliPalette[Math.floor(Math.random() * diwaliPalette.length)],
              size: 1.8 + Math.random() * 2.2,
              life: 1,
              decay: 0.9 + Math.random() * 0.5,
            });
          }
        }
        if (fountainSparks.length > 260) {
          fountainSparks.splice(0, fountainSparks.length - 260);
        }

        // Draw & update fountain sparks
        for (let i = fountainSparks.length - 1; i >= 0; i--) {
          const sp = fountainSparks[i];
          sp.vy += sp.gravity * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= sp.decay * dt;
          if (sp.life <= 0 || sp.y > height + 10) {
            fountainSparks.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, sp.life);
          ctx.fillStyle = sp.color;
          ctx.shadowColor = sp.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Update & draw climbing rockets with glowing trails
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 14) r.trail.shift();
          r.vy += 120 * dt;
          r.x += r.vx * dt;
          r.y += r.vy * dt;

          // Trail glow
          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            const ratio = (t + 1) / r.trail.length;
            ctx.save();
            ctx.globalAlpha = ratio * 0.85;
            ctx.fillStyle = t > r.trail.length - 4 ? "#FFF8DC" : r.color;
            ctx.shadowColor = r.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.5 + ratio * 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Rocket head
          ctx.save();
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowColor = r.color;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(r.x, r.y, 3.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (r.y <= r.targetY || r.vy >= -90) {
            explodeRocket(r);
            rockets.splice(i, 1);
          }
        }

        // Shockwave rings
        for (let i = fireworkRings.length - 1; i >= 0; i--) {
          const rg = fireworkRings[i];
          rg.radius += (rg.maxRadius - rg.radius) * Math.min(1, dt * 8);
          rg.life -= dt * 2.4;
          if (rg.life <= 0) {
            fireworkRings.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = rg.life * 0.55;
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Aerial firework burst particles
        for (let i = fireworkParticles.length - 1; i >= 0; i--) {
          const fp = fireworkParticles[i];
          fp.vx *= Math.pow(fp.drag, dt * 60);
          fp.vy = fp.vy * Math.pow(fp.drag, dt * 60) + fp.gravity * dt;
          fp.x += fp.vx * dt;
          fp.y += fp.vy * dt;
          fp.life -= fp.decay * dt;
          if (fp.life <= 0) {
            fireworkParticles.splice(i, 1);
            continue;
          }
          const twinkleAlpha = fp.twinkle ? 0.55 + 0.45 * Math.sin(elapsed * 0.02 + i) : 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, fp.life * twinkleAlpha);
          ctx.fillStyle = fp.color;
          ctx.shadowColor = fp.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(fp.x, fp.y, fp.size * Math.max(0.45, fp.life), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Update & draw golden confetti pieces
      for (const p of pieces) {
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
        p.swayPhase += dt * 3.2;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.y > height + 30) {
          if (p.recycle) {
            p.x = Math.random() * width;
            p.y = -20;
            p.vx = (Math.random() - 0.5) * 55;
            p.vy = 150 + Math.random() * 230;
          }
          continue;
        }

        const flipScale = Math.max(0.18, Math.abs(Math.cos(p.tilt)));
        ctx.save();
        ctx.globalAlpha = globalAlpha * (p.shimmer ? 0.72 + 0.28 * flipScale : 0.9);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, flipScale);
        ctx.fillStyle = p.color;

        if (p.shimmer) {
          ctx.shadowColor = "rgba(255, 224, 115, 0.7)";
          ctx.shadowBlur = 6;
        }

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "diamond") {
          ctx.beginPath();
          ctx.moveTo(0, -p.h * 0.55);
          ctx.lineTo(p.w * 0.55, 0);
          ctx.lineTo(0, p.h * 0.55);
          ctx.lineTo(-p.w * 0.55, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-p.w * 0.35, -p.h * 0.75, p.w * 0.7, p.h * 1.5);
        } else {
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h * 0.72);
        }
        ctx.restore();
      }

      // Draw glowing golden sparkles
      for (const s of sparkles) {
        s.phase += s.speed * dt;
        s.y += s.vy * dt;
        if (isFinalVictory && s.y > height + 10) {
          s.y = -10;
          s.x = Math.random() * width;
        }
        const twinkle = Math.max(0, Math.sin(s.phase));
        if (twinkle <= 0.05) continue;
        ctx.save();
        ctx.globalAlpha = globalAlpha * twinkle * 0.95;
        ctx.translate(s.x, s.y);
        ctx.fillStyle = "#FFF7CC";
        ctx.shadowColor = "#FACC15";
        ctx.shadowBlur = 12;
        const r = s.size * (0.65 + twinkle * 0.55);
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.24, -r * 0.24);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.24, r * 0.24);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.24, r * 0.24);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.24, -r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      this.confettiRaf = requestAnimationFrame(tick);
    };

    this.confettiRaf = requestAnimationFrame(tick);
  }

  #stopGoldenConfetti() {
    if (this.confettiRaf) {
      cancelAnimationFrame(this.confettiRaf);
      this.confettiRaf = null;
    }
    clearTimeout(this.confettiBannerTimer);
    this.confettiBannerTimer = null;
    if (this.victoryBanner) {
      this.victoryBanner.hidden = true;
    }
    if (this.confettiCanvas && typeof this.confettiCanvas.getContext === "function") {
      const ctx = this.confettiCanvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);
      }
    }
  }

  #handleGameOver({ reason, level, score, distancePx }) {
    clearTimeout(this.victoryTimer);
    clearTimeout(this.tutorialTimer);
    this.#stopGoldenConfetti();
    const kickerEl = document.getElementById("gameover-kicker");
    const titleEl = document.getElementById("gameover-title");
    const msgEl = document.getElementById("gameover-msg");
    const distEl = document.getElementById("gameover-dist");
    const scoreEl = document.getElementById("gameover-score");
    const isTime = reason === "time";
    if (kickerEl) {
      kickerEl.textContent = isTime
        ? `LEVEL ${String(level.id).padStart(2, "0")} • TIME EXPIRED`
        : `LEVEL ${String(level.id).padStart(2, "0")} • ALL 3 LIVES LOST`;
    }
    if (titleEl) titleEl.textContent = isTime ? "TIME UP" : "GAME OVER";
    if (msgEl) {
      msgEl.textContent = isTime
        ? "Time ran out before crossing the finish line. Retry this level!"
        : "All 3 lives lost! Retry this level from the beginning.";
    }
    if (distEl) distEl.textContent = `${(distancePx / 3200).toFixed(2)} KM`;
    if (scoreEl) scoreEl.textContent = String(score);
    if (this.gameOverModal) this.gameOverModal.hidden = false;
  }

  #findLevelById(levelId) {
    for (const w of WORLD_DATA) {
      const found = w.levels.find((l) => l.id === levelId);
      if (found) return found;
    }
    return WORLD_DATA[0].levels[0];
  }

  #buildWorldTabs() {
    const tabsWrap = document.getElementById("world-tabs");
    if (!tabsWrap) return;
    tabsWrap.innerHTML = "";

    WORLD_DATA.forEach((world, idx) => {
      const unlockedInWorld = world.levels.filter((l) => l.id <= this.state.highestUnlockedLevel).length;
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "world-tab";
      tab.style.setProperty("--tab-accent", world.accent);
      tab.style.setProperty("--tab-glow", world.glow);
      tab.innerHTML = `
        <span class="world-tab-num">WORLD 0${world.number}</span>
        <span class="world-tab-name">${world.name}</span>
        <span class="world-tab-progress">${unlockedInWorld} / ${world.levels.length} UNLOCKED</span>
      `;
      tab.addEventListener("click", () => {
        if (this.state.activeWorldIndex === idx) return;
        this.sound.playSwitch();
        this.state.activeWorldIndex = idx;
        this.#syncLevelUI();
      });
      tabsWrap.appendChild(tab);
    });
  }

  #syncLevelUI() {
    const world = WORLD_DATA[this.state.activeWorldIndex];
    if (this.levelOverlay) {
      this.levelOverlay.style.setProperty("--world-accent", world.accent);
      this.levelOverlay.style.setProperty("--world-glow", world.glow);
    }

    const heading = document.getElementById("world-heading");
    if (heading) heading.textContent = world.name;

    const carBadge = document.getElementById("level-car-badge");
    if (carBadge) carBadge.textContent = `CAR: ${this.state.selectedCar.name}`;

    document.querySelectorAll("#world-tabs .world-tab").forEach((tab, idx) => {
      tab.classList.toggle("is-active", idx === this.state.activeWorldIndex);
    });

    this.#renderLevelGrid(world);

    const activeLevel = this.#findLevelById(this.state.selectedLevelId);
    const tagEl = document.getElementById("selected-level-tag");
    const nameEl = document.getElementById("selected-level-name");
    if (tagEl) tagEl.textContent = `LEVEL ${String(activeLevel.id).padStart(2, "0")} • ${activeLevel.difficulty}`;
    if (nameEl) nameEl.textContent = activeLevel.name;
  }

  #renderLevelGrid(world) {
    const grid = document.getElementById("level-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const lockSvg = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
    `;

    world.levels.forEach((level, idx) => {
      const isUnlocked = level.id <= this.state.highestUnlockedLevel;
      const isSelected = level.id === this.state.selectedLevelId;
      const diffClass = `diff-badge--${level.difficulty.toLowerCase()}`;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card${isUnlocked ? "" : " is-locked"}${isSelected ? " is-selected" : ""}`;
      card.style.setProperty("--card-idx", String(idx));
      card.setAttribute("role", "listitem");
      card.innerHTML = `
        <span class="btn-sheen" aria-hidden="true"></span>
        <div class="level-card-top">
          <span class="level-num">${String(level.id).padStart(2, "0")}</span>
          <span class="diff-badge ${diffClass}">${level.difficulty}</span>
        </div>
        <div class="level-card-body">
          <strong class="level-name">${level.name}</strong>
          <span class="level-meta">${level.distance} &bull; ${world.name}</span>
        </div>
        <div class="level-card-foot">
          ${
            isUnlocked
              ? `<span class="level-status-open">${isSelected ? "SELECTED" : "READY"}</span><span>&rsaquo;</span>`
              : `<span class="level-lock-pill">${lockSvg}<span>LOCKED</span></span>`
          }
        </div>
      `;

      card.addEventListener("click", () => {
        if (!isUnlocked) {
          this.sound.playClick();
          this.#showToast(`LEVEL ${String(level.id).padStart(2, "0")} LOCKED — BEAT LEVEL ${String(level.id - 1).padStart(2, "0")} FIRST`);
          return;
        }
        this.sound.playHover();
        this.#saveSelectedLevel(level.id);
        this.#syncLevelUI();
      });

      grid.appendChild(card);
    });
  }

  #switchCarTo(newIndex, direction) {
    if (newIndex === this.state.browsingCarIndex) return;
    this.sound.playSwitch();
    this.switchAnim = {
      active: true,
      progress: 0,
      direction,
      fromIndex: this.state.browsingCarIndex,
    };
    this.state.browsingCarIndex = newIndex;
    this.#syncGarageUI();
  }

  #syncGarageUI() {
    const car = CAR_ROSTER[this.state.browsingCarIndex];
    const savedCar = CAR_ROSTER[this.state.savedCarIndex];

    if (this.garageOverlay) {
      this.garageOverlay.style.setProperty("--car-accent", car.colors.accent);
      this.garageOverlay.style.setProperty("--car-glow", car.colors.glow);
    }

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText("car-class-badge", car.carClass);
    setText("car-name", car.name);
    setText("car-tagline", car.tagline);
    setText("garage-saved-badge", `SAVED: ${savedCar.name}`);

    const isCurrentlySaved = this.state.browsingCarIndex === this.state.savedCarIndex;
    setText("select-btn-sub", isCurrentlySaved ? "CURRENTLY EQUIPPED" : "LOCK IN FOR RACE");

    const stats = [
      ["speed", car.stats.speed],
      ["accel", car.stats.accel],
      ["handling", car.stats.handling],
      ["nitro", car.stats.nitro],
    ];
    for (const [key, val] of stats) {
      const bar = document.getElementById(`stat-${key}`);
      const num = document.getElementById(`val-${key}`);
      if (bar) bar.style.width = `${val}%`;
      if (num) num.textContent = String(val);
    }

    document.querySelectorAll("#car-dots .car-dot").forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === this.state.browsingCarIndex);
    });
  }

  #closeModals() {
    this.#stopGoldenConfetti();
    if (this.settingsModal) this.settingsModal.hidden = true;
    if (this.exitModal) this.exitModal.hidden = true;
    if (this.victoryModal) this.victoryModal.hidden = true;
    if (this.gameOverModal) this.gameOverModal.hidden = true;
    if (this.creditsModal) this.creditsModal.hidden = true;
  }

  #showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.hidden = true;
    }, 3200);
  }

  #handleResize() {
    this.canvasManager.resize();
    if (this.resolutionEl) {
      this.resolutionEl.textContent = `${this.canvasManager.width} × ${this.canvasManager.height}`;
    }
    if (this.dprEl) {
      this.dprEl.textContent = this.canvasManager.dpr.toFixed(1);
    }
  }

  #loop(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    const elapsedSec = now / 1000;

    // Update FPS readout every 0.5s
    this.fpsFrames++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      const fps = Math.round(this.fpsFrames / this.fpsTimer);
      if (this.fpsEl) this.fpsEl.textContent = `${fps} FPS`;
      this.fpsFrames = 0;
      this.fpsTimer = 0;
    }

    // Update smooth car switching animation
    if (this.switchAnim.active) {
      this.switchAnim.progress = Math.min(1, this.switchAnim.progress + dt * 3.4);
      if (this.switchAnim.progress >= 1) {
        this.switchAnim.active = false;
      }
    }

    const { ctx, width, height } = this.canvasManager;
    this.carRenderer.update(dt);
    ctx.clearRect(0, 0, width, height);

    if (this.state.screen === "menu") {
      this.roadScene.update(dt, this.state.speedMultiplier);
      this.roadScene.render(ctx, width, height, elapsedSec, this.state.glowEnabled);
      this.carRenderer.render(
        ctx,
        width,
        height,
        elapsedSec,
        this.state.glowEnabled,
        this.state.selectedCar
      );
    } else if (this.state.screen === "levels") {
      const activeWorld = WORLD_DATA[this.state.activeWorldIndex];
      this.worldBgRenderer.update(dt, activeWorld.theme);
      this.worldBgRenderer.render(ctx, width, height, elapsedSec, activeWorld, this.state.glowEnabled);
    } else if (this.state.screen === "race") {
      this.racingScene.update(dt, width, height);
      this.racingScene.render(ctx, width, height, elapsedSec, this.state.glowEnabled);

      const smooth = 1 - Math.exp(-12 * dt);
      const targetKmh = this.racingScene.player.speed * 0.42;
      this.hudDisplay.speed += (targetKmh - this.hudDisplay.speed) * smooth;
      this.hudDisplay.score += (this.racingScene.player.score - this.hudDisplay.score) * smooth;
      this.hudDisplay.fuel += (this.racingScene.player.fuel - this.hudDisplay.fuel) * smooth;
      this.hudDisplay.nitro += (this.racingScene.player.nitro - this.hudDisplay.nitro) * smooth;

      const nitroBarEl = document.getElementById("race-nitro-bar");
      const nitroValEl = document.getElementById("race-nitro-val");
      const nitroGaugeEl = document.getElementById("race-nitro-gauge");
      const nitroBtnEl = document.getElementById("btn-nitro");
      const nitroPct = Math.round(this.hudDisplay.nitro);
      if (nitroBarEl) nitroBarEl.style.width = `${Math.max(0, Math.min(100, this.hudDisplay.nitro))}%`;
      if (nitroValEl) nitroValEl.textContent = `${nitroPct}%`;
      if (nitroGaugeEl) nitroGaugeEl.classList.toggle("is-boosting", this.racingScene.player.nitroActive);
      if (nitroBtnEl) {
        nitroBtnEl.classList.toggle("is-active", this.racingScene.player.nitroActive);
        nitroBtnEl.disabled = !this.racingScene.player.nitroActive && this.racingScene.player.nitro < 18;
      }

      const speedEl = document.getElementById("race-speed");
      const distEl = document.getElementById("race-distance");
      const scoreEl = document.getElementById("race-score");
      const timerEl = document.getElementById("race-timer");
      const fuelBarEl = document.getElementById("race-fuel-bar");
      const fuelValEl = document.getElementById("race-fuel-val");
      const fuelGaugeEl = document.getElementById("race-fuel-gauge");
      const lowFuelBanner = document.getElementById("low-fuel-warning");

      if (speedEl) {
        const kmh = Math.abs(Math.round(this.hudDisplay.speed));
        const unit = this.racingScene.player.speed < -5 ? "REV" : "KM/H";
        speedEl.innerHTML = `${kmh} <small>${unit}</small>`;
      }
      const gearEl = document.getElementById("race-gear");
      if (gearEl) {
        const spd = this.racingScene.player.speed;
        gearEl.textContent = this.racingScene.input.drift && Math.abs(spd) > 95
          ? "HB"
          : spd < -5
            ? "R"
            : Math.abs(spd) < 4
              ? "N"
              : "D";
      }
      if (distEl) {
        const km = (this.racingScene.player.distancePx / 3200).toFixed(2);
        distEl.textContent = `${km} KM`;
      }
      if (scoreEl) {
        scoreEl.textContent = String(Math.round(this.hudDisplay.score));
      }
      if (timerEl) {
        const remSec = Math.max(0, Math.ceil(this.racingScene.timeRemaining));
        const mins = String(Math.floor(remSec / 60)).padStart(2, "0");
        const secs = String(remSec % 60).padStart(2, "0");
        timerEl.textContent = `${mins}:${secs}`;
      }
      const timerPill = document.getElementById("race-timer-pill");
      if (timerPill) {
        timerPill.classList.toggle("is-low-time", this.racingScene.timeRemaining <= 10);
      }

      const fuelPct = Math.round(this.hudDisplay.fuel);
      if (fuelBarEl) fuelBarEl.style.width = `${Math.max(0, Math.min(100, this.hudDisplay.fuel))}%`;
      if (fuelValEl) fuelValEl.textContent = `${fuelPct}%`;
      const isLowFuel = this.racingScene.player.fuel <= 25;
      if (fuelGaugeEl) {
        fuelGaugeEl.classList.toggle("is-refueling", this.racingScene.refuelFlash > 0);
        fuelGaugeEl.classList.toggle("is-low-fuel", isLowFuel);
      }
      if (lowFuelBanner) {
        lowFuelBanner.hidden = !isLowFuel;
      }

      document.querySelectorAll("#race-lives .life-pip").forEach((pip, idx) => {
        pip.classList.toggle("is-active", idx < this.racingScene.player.lives);
      });

      const routeEl = document.getElementById("route-indicator");
      const routeTextEl = document.getElementById("route-indicator-text");
      const routeMsg = this.racingScene.getRouteStatusText();
      if (routeEl && routeTextEl) {
        routeEl.hidden = !routeMsg;
        if (routeMsg) routeTextEl.textContent = routeMsg;
      }
    } else {
      const activeCar = CAR_ROSTER[this.state.browsingCarIndex];
      this.garageScene.update(dt);
      this.garageScene.render(ctx, width, height, elapsedSec, activeCar, this.state.glowEnabled);

      const garageYFrac = height < 660 ? 0.53 : 0.54;
      const garageScale = width < 600 ? 1.08 : 1.32;

      if (this.switchAnim.active) {
        const t = this.switchAnim.progress;
        const ease = 1 - Math.pow(1 - t, 3);
        const slideDist = Math.min(width * 0.42, 340);

        // Outgoing car slides & fades out
        const prevCar = CAR_ROSTER[this.switchAnim.fromIndex];
        this.carRenderer.render(ctx, width, height, elapsedSec, this.state.glowEnabled, prevCar, {
          xOffset: -this.switchAnim.direction * ease * slideDist,
          alpha: 1 - ease,
          baseYFrac: garageYFrac,
          scaleBoost: garageScale,
          showParticles: false,
        });

        // Incoming car slides & fades in
        this.carRenderer.render(ctx, width, height, elapsedSec, this.state.glowEnabled, activeCar, {
          xOffset: this.switchAnim.direction * (1 - ease) * slideDist,
          alpha: ease,
          baseYFrac: garageYFrac,
          scaleBoost: garageScale,
          showParticles: true,
        });
      } else {
        this.carRenderer.render(ctx, width, height, elapsedSec, this.state.glowEnabled, activeCar, {
          baseYFrac: garageYFrac,
          scaleBoost: garageScale,
        });
      }
    }

    requestAnimationFrame((t) => this.#loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new FuelRushApp();
});
