/**
 * FUEL RUSH — Phase 2: Animated Main Menu
 *
 * Modular Architecture:
 *  - CONFIG: Centralized palette, timing & rendering constants
 *  - CanvasManager: High-DPI responsive canvas sizing
 *  - SoundEngine: Lightweight Web Audio API arcade SFX
 *  - NeonRoadScene: 60fps perspective neon highway, skyline & moving lights
 *  - HeroCarRenderer: Detailed arcade supercar with idle suspension, glow & exhaust
 *  - FuelRushApp: Main loop, UI interactions, settings & standby controls
 */

"use strict";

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
    sunTop: "#ffb800",
    sunBottom: "#ff2a55",
    asphaltTop: "#070a14",
    asphaltBottom: "#0e1528",
    cyan: "#00f0ff",
    amber: "#ffb800",
    crimson: "#ff2a55",
    orange: "#ff6a00",
  },
});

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
 * Synthesizes subtle arcade UI hover, click, and ignition sounds
 * using the Web Audio API without external audio assets.
 */
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  #ensureContext() {
    if (!this.enabled) return null;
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

    // Road trapezoid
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

      // Subtle lit rooftop / windows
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

    // Subtle horizontal road ribs rushing toward camera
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

    // Moving lane dashes (center + left/right lane dividers)
    const dashCount = 10;
    for (let i = 0; i < dashCount; i++) {
      const z0 = ((i / dashCount) + this.scrollOffset) % 1;
      const z1 = Math.min(1, z0 + 0.048);
      if (z0 < 0.03 || z1 <= z0) continue;

      const p0 = this.#project(z0, horizonY, height, centerX, topHalfW, bottomHalfW);
      const p1 = this.#project(z1, horizonY, height, centerX, topHalfW, bottomHalfW);

      // Center amber speed dashes
      ctx.strokeStyle = glowEnabled
        ? `rgba(255, 184, 0, ${(0.25 + p0.p * 0.65).toFixed(2)})`
        : "rgba(255, 184, 0, 0.5)";
      ctx.lineWidth = 1.5 + p0.p * 4.2;
      ctx.beginPath();
      ctx.moveTo(centerX, p0.y);
      ctx.lineTo(centerX, p1.y);
      ctx.stroke();

      // Side lane cyan dashes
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

    // Left neon crimson rail
    ctx.strokeStyle = CONFIG.colors.crimson;
    ctx.shadowColor = CONFIG.colors.crimson;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - topHalfW, horizonY);
    ctx.lineTo(centerX - bottomHalfW, height);
    ctx.stroke();

    // Right neon cyan rail
    ctx.strokeStyle = CONFIG.colors.cyan;
    ctx.shadowColor = CONFIG.colors.cyan;
    ctx.beginPath();
    ctx.moveTo(centerX + topHalfW, horizonY);
    ctx.lineTo(centerX + bottomHalfW, height);
    ctx.stroke();

    // Moving Roadside Neon Light Pylons
    const poleCount = 7;
    ctx.shadowBlur = glowEnabled ? 18 : 0;

    for (let i = 0; i < poleCount; i++) {
      const z = ((i / poleCount) + this.scrollOffset) % 1;
      if (z < 0.04) continue;
      const { y, halfW, p } = this.#project(z, horizonY, height, centerX, topHalfW, bottomHalfW);
      const poleH = (18 + p * 115) * (height < 600 ? 0.75 : 1);
      const offsetOut = 10 + p * 26;
      const orbR = 2 + p * 5.5;

      // Left Pylon (Crimson / Amber)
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

      // Right Pylon (Cyan)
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
 * Renders a detailed rear-chase arcade supercar on the neon road
 * with smooth idle suspension bounce, headlight beams, underglow,
 * pulsing LED taillights, and exhaust spark particles.
 */
class HeroCarRenderer {
  constructor() {
    this.particles = [];
  }

  update(dt) {
    // Emit subtle idle exhaust embers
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

  render(ctx, width, height, time, glowEnabled) {
    // Position car cleanly in the lower road zone
    const carCenterX = width * 0.5;
    const baseY = height * (height < 640 ? 0.85 : 0.82);
    const scale = Math.min(width / 820, height / 620, 1.32);
    const carScale = Math.max(0.56, scale);

    // Idle engine suspension bounce + micro-vibration + subtle roll
    const bounceY = Math.sin(time * 2.7) * 2.4 * carScale;
    const engineVib = Math.sin(time * 32) * 0.35 * carScale;
    const idleRoll = Math.sin(time * 1.35) * 0.009;
    const glowPulse = 0.72 + 0.28 * Math.sin(time * 3.4);

    const carW = 190 * carScale;
    const carH = 88 * carScale;

    ctx.save();
    ctx.translate(carCenterX, baseY + bounceY + engineVib);
    ctx.rotate(idleRoll);

    // 1. Forward Headlight Beams onto the Road
    this.#drawHeadlights(ctx, carW, carH, glowPulse);

    // 2. Pulsing Neon Underglow & Contact Shadow
    this.#drawUnderglow(ctx, carW, carH, glowPulse, glowEnabled);

    // 3. Exhaust Ember Particles
    this.#drawParticles(ctx, carW, carH, glowEnabled);

    // 4. Wide Rear Tires
    this.#drawTires(ctx, carW, carH);

    // 5. Sculpted Widebody Chassis
    this.#drawChassis(ctx, carW, carH);

    // 6. Cockpit Glass & Roof
    this.#drawCockpit(ctx, carW, carH);

    // 7. GT Carbon Rear Wing / Spoiler
    this.#drawSpoiler(ctx, carW, carH, glowEnabled);

    // 8. Glowing LED Taillights & Twin Exhausts
    this.#drawTaillightsAndExhaust(ctx, carW, carH, glowPulse, glowEnabled);

    ctx.restore();
  }

  #drawHeadlights(ctx, carW, carH, pulse) {
    ctx.save();
    const beamLen = carH * 2.6;
    const leftX = -carW * 0.34;
    const rightX = carW * 0.34;

    for (const bx of [leftX, rightX]) {
      const grad = ctx.createLinearGradient(bx, -carH * 0.35, bx, -beamLen);
      grad.addColorStop(0, `rgba(0, 240, 255, ${(0.22 * pulse).toFixed(2)})`);
      grad.addColorStop(1, "rgba(0, 240, 255, 0)");

      ctx.fillStyle = grad;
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

  #drawUnderglow(ctx, carW, carH, pulse, glowEnabled) {
    ctx.save();
    if (glowEnabled) {
      const underGrad = ctx.createRadialGradient(0, carH * 0.25, carW * 0.08, 0, carH * 0.25, carW * 0.65);
      underGrad.addColorStop(0, `rgba(0, 240, 255, ${(0.42 * pulse).toFixed(2)})`);
      underGrad.addColorStop(0.55, `rgba(255, 184, 0, ${(0.16 * pulse).toFixed(2)})`);
      underGrad.addColorStop(1, "rgba(0, 240, 255, 0)");

      ctx.fillStyle = underGrad;
      ctx.beginPath();
      ctx.ellipse(0, carH * 0.28, carW * 0.66, carH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
    ctx.beginPath();
    ctx.ellipse(0, carH * 0.24, carW * 0.5, carH * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  #drawParticles(ctx, carW, carH, glowEnabled) {
    ctx.save();
    for (const p of this.particles) {
      const px = p.xOffset * carW;
      const py = carH * 0.16 + p.yOffset;
      ctx.globalAlpha = Math.max(0, p.life * 0.85);
      ctx.fillStyle = p.life > 0.5 ? CONFIG.colors.amber : CONFIG.colors.crimson;
      if (glowEnabled) {
        ctx.shadowColor = CONFIG.colors.amber;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  #drawTires(ctx, carW, carH) {
    ctx.save();
    const tireW = carW * 0.14;
    const tireH = carH * 0.34;
    const tireY = carH * 0.02;

    for (const side of [-1, 1]) {
      const tx = side * carW * 0.41 - tireW * 0.5;
      ctx.fillStyle = "#07090f";
      this.#roundRect(ctx, tx, tireY, tireW, tireH, 4);
      ctx.fill();

      // Subtle rim highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.lineWidth = 1;
      ctx.strokeRect(tx + 2, tireY + 4, tireW - 4, tireH - 8);
    }
    ctx.restore();
  }

  #drawChassis(ctx, carW, carH) {
    ctx.save();

    // Main widebody silhouette
    const bodyGrad = ctx.createLinearGradient(0, -carH * 0.55, 0, carH * 0.25);
    bodyGrad.addColorStop(0, "#23345c");
    bodyGrad.addColorStop(0.45, "#111930");
    bodyGrad.addColorStop(1, "#070b14");

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-carW * 0.36, -carH * 0.28);
    ctx.lineTo(-carW * 0.47, -carH * 0.04);
    ctx.lineTo(-carW * 0.45, carH * 0.18);
    ctx.lineTo(-carW * 0.32, carH * 0.24);
    ctx.lineTo(carW * 0.32, carH * 0.24);
    ctx.lineTo(carW * 0.45, carH * 0.18);
    ctx.lineTo(carW * 0.47, -carH * 0.04);
    ctx.lineTo(carW * 0.36, -carH * 0.28);
    ctx.closePath();
    ctx.fill();

    // Metallic rim outline
    ctx.strokeStyle = "rgba(0, 240, 255, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Racing center stripe (Amber/Orange)
    const stripeGrad = ctx.createLinearGradient(0, -carH * 0.3, 0, carH * 0.15);
    stripeGrad.addColorStop(0, CONFIG.colors.amber);
    stripeGrad.addColorStop(1, CONFIG.colors.orange);
    ctx.fillStyle = stripeGrad;
    ctx.beginPath();
    ctx.moveTo(-carW * 0.055, -carH * 0.28);
    ctx.lineTo(carW * 0.055, -carH * 0.28);
    ctx.lineTo(carW * 0.08, carH * 0.16);
    ctx.lineTo(-carW * 0.08, carH * 0.16);
    ctx.closePath();
    ctx.fill();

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

  #drawCockpit(ctx, carW, carH) {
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

    // Specular glass streak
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

  #drawSpoiler(ctx, carW, carH, glowEnabled) {
    ctx.save();
    // Wing struts
    ctx.fillStyle = "#090e1a";
    ctx.fillRect(-carW * 0.24, -carH * 0.36, carW * 0.045, carH * 0.16);
    ctx.fillRect(carW * 0.195, -carH * 0.36, carW * 0.045, carH * 0.16);

    // Main carbon wing blade
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(-carW * 0.45, -carH * 0.4);
    ctx.lineTo(carW * 0.45, -carH * 0.4);
    ctx.lineTo(carW * 0.42, -carH * 0.31);
    ctx.lineTo(-carW * 0.42, -carH * 0.31);
    ctx.closePath();
    ctx.fill();

    // Neon cyan edge highlight on spoiler
    ctx.strokeStyle = CONFIG.colors.cyan;
    ctx.lineWidth = 1.6;
    if (glowEnabled) {
      ctx.shadowColor = CONFIG.colors.cyan;
      ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.moveTo(-carW * 0.44, -carH * 0.39);
    ctx.lineTo(carW * 0.44, -carH * 0.39);
    ctx.stroke();
    ctx.restore();
  }

  #drawTaillightsAndExhaust(ctx, carW, carH, pulse, glowEnabled) {
    ctx.save();
    if (glowEnabled) {
      ctx.shadowColor = CONFIG.colors.crimson;
      ctx.shadowBlur = 18 * pulse;
    }

    // Left & Right wraparound LED taillights
    ctx.fillStyle = `rgba(255, 42, 85, ${(0.85 + 0.15 * pulse).toFixed(2)})`;
    for (const side of [-1, 1]) {
      const lx = side === -1 ? -carW * 0.42 : carW * 0.21;
      this.#roundRect(ctx, lx, -carH * 0.03, carW * 0.21, carH * 0.095, 3);
      ctx.fill();

      // Bright inner LED core
      ctx.fillStyle = "#ffd6df";
      this.#roundRect(ctx, lx + carW * 0.025, -carH * 0.005, carW * 0.16, carH * 0.035, 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 42, 85, ${(0.85 + 0.15 * pulse).toFixed(2)})`;
    }

    // Twin glowing exhaust pipes
    ctx.shadowColor = CONFIG.colors.amber;
    ctx.shadowBlur = glowEnabled ? 14 * pulse : 0;
    for (const side of [-1, 1]) {
      const ex = side * carW * 0.25;
      const ey = carH * 0.17;
      ctx.fillStyle = "#161d2e";
      ctx.beginPath();
      ctx.arc(ex, ey, carW * 0.034, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 184, 0, ${(0.65 + 0.35 * pulse).toFixed(2)})`;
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
 * Main application coordinator for Phase 2 Animated Main Menu.
 */
class FuelRushApp {
  constructor() {
    this.canvasManager = new CanvasManager(CONFIG.canvasId);
    this.sound = new SoundEngine();
    this.roadScene = new NeonRoadScene();
    this.carRenderer = new HeroCarRenderer();

    this.resolutionEl = document.getElementById(CONFIG.resolutionLabelId);
    this.dprEl = document.getElementById(CONFIG.dprLabelId);
    this.fpsEl = document.getElementById(CONFIG.fpsLabelId);

    this.settingsModal = document.getElementById("modal-settings");
    this.exitModal = document.getElementById("modal-exit");
    this.toastEl = document.getElementById("arcade-toast");

    this.state = {
      glowEnabled: true,
      speedMultiplier: 1,
      standby: false,
    };

    this.lastTime = performance.now();
    this.fpsFrames = 0;
    this.fpsTimer = 0;
    this.toastTimer = null;

    this.#bindEvents();
    this.#handleResize();
    requestAnimationFrame((t) => this.#loop(t));
  }

  #bindEvents() {
    window.addEventListener("resize", () => this.#handleResize());

    // Menu Buttons (PLAY, SETTINGS, EXIT)
    const buttons = document.querySelectorAll(".arcade-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound.playHover());
      btn.addEventListener("focus", () => this.sound.playHover());
      btn.addEventListener("click", () => this.#handleMenuAction(btn.dataset.action));
    });

    // Modal close triggers
    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => {
        this.sound.playClick();
        this.#closeModals();
      });
    });

    // Escape key closes open modals
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.#closeModals();
      }
    });

    // Settings controls
    const toggleSfx = document.getElementById("toggle-sfx");
    const toggleGlow = document.getElementById("toggle-glow");
    const selectSpeed = document.getElementById("select-speed");

    toggleSfx?.addEventListener("change", (e) => {
      this.sound.enabled = e.target.checked;
      if (this.sound.enabled) this.sound.playClick();
    });

    toggleGlow?.addEventListener("change", (e) => {
      this.state.glowEnabled = e.target.checked;
      this.sound.playClick();
    });

    selectSpeed?.addEventListener("change", (e) => {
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
        this.state.standby
          ? "CABINET IN STANDBY MODE — PRESS PLAY TO RESUME"
          : "SYSTEM ONLINE"
      );
    });
  }

  #handleMenuAction(action) {
    if (action === "play") {
      this.sound.playIgnition();
      this.state.standby = false;
      this.state.speedMultiplier = parseFloat(document.getElementById("select-speed")?.value || "1");
      this.#showToast("IGNITION ENGAGED — PHASE 3 GAMEPLAY READY NEXT!");
    } else if (action === "settings") {
      this.sound.playClick();
      if (this.settingsModal) this.settingsModal.hidden = false;
    } else if (action === "exit") {
      this.sound.playClick();
      if (this.exitModal) this.exitModal.hidden = false;
    }
  }

  #closeModals() {
    if (this.settingsModal) this.settingsModal.hidden = true;
    if (this.exitModal) this.exitModal.hidden = true;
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

    // Update & Render 60fps Scene
    const { ctx, width, height } = this.canvasManager;
    this.roadScene.update(dt, this.state.speedMultiplier);
    this.carRenderer.update(dt);

    ctx.clearRect(0, 0, width, height);
    this.roadScene.render(ctx, width, height, elapsedSec, this.state.glowEnabled);
    this.carRenderer.render(ctx, width, height, elapsedSec, this.state.glowEnabled);

    requestAnimationFrame((t) => this.#loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new FuelRushApp();
});
