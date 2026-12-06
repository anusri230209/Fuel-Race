/**
 * FUEL RACE — Phase 1: Project Setup & Viewport Architecture
 *
 * Modular structure ready for future gameplay systems:
 *  - CONFIG: Centralized theme & rendering constants
 *  - CanvasManager: High-DPI responsive canvas sizing
 *  - BackdropRenderer: Static premium arcade backdrop (no gameplay yet)
 *  - FuelRaceApp: Application lifecycle & resize coordination
 */

"use strict";

const CONFIG = Object.freeze({
  canvasId: "game-canvas",
  resolutionLabelId: "canvas-resolution",
  dprLabelId: "canvas-dpr",
  maxDpr: 2,
  colors: {
    skyTop: "#05070d",
    skyBottom: "#0c1324",
    gridLine: "rgba(0, 240, 255, 0.08)",
    horizonGlow: "rgba(255, 184, 0, 0.14)",
    shoulderLeft: "rgba(255, 42, 85, 0.35)",
    shoulderRight: "rgba(0, 240, 255, 0.35)",
    laneDash: "rgba(255, 184, 0, 0.28)",
  },
});

/**
 * Manages the HTML5 canvas element, responsive full-screen sizing,
 * and crisp devicePixelRatio (DPR) scaling.
 */
class CanvasManager {
  /**
   * @param {string} canvasId
   */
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

  /**
   * Synchronizes canvas backing store dimensions with the current viewport.
   */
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
 * Renders the static Phase 1 arcade racing backdrop on the canvas.
 * Gameplay entities, physics, and input loops will be added in later phases.
 */
class BackdropRenderer {
  /**
   * @param {CanvasManager} canvasManager
   */
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
  }

  /**
   * Draws the ambient racing grid and perspective track silhouette.
   */
  render() {
    const { ctx, width, height } = this.canvasManager;
    const { colors } = CONFIG;

    ctx.clearRect(0, 0, width, height);

    // 1. Deep arcade sky/asphalt gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, colors.skyTop);
    bgGradient.addColorStop(1, colors.skyBottom);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle horizon glow
    const horizonY = height * 0.52;
    const glowGradient = ctx.createRadialGradient(
      width * 0.5,
      horizonY,
      10,
      width * 0.5,
      horizonY,
      Math.max(width, height) * 0.55
    );
    glowGradient.addColorStop(0, colors.horizonGlow);
    glowGradient.addColorStop(1, "transparent");
    ctx.fillStyle = glowGradient;
    ctx.fillRect(0, 0, width, height);

    // 3. Subtle background grid
    this.#drawGrid(ctx, width, height, colors.gridLine);

    // 4. Minimal perspective track silhouette (visual framing only)
    this.#drawTrackSilhouette(ctx, width, height, horizonY, colors);
  }

  /**
   * @private
   */
  #drawGrid(ctx, width, height, strokeStyle) {
    const step = 48;
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }

    ctx.stroke();
    ctx.restore();
  }

  /**
   * @private
   */
  #drawTrackSilhouette(ctx, width, height, horizonY, colors) {
    const centerX = width * 0.5;
    const topHalfWidth = Math.min(width * 0.06, 60);
    const bottomHalfWidth = Math.min(width * 0.34, 380);

    ctx.save();

    // Left neon shoulder
    ctx.strokeStyle = colors.shoulderLeft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - topHalfWidth, horizonY);
    ctx.lineTo(centerX - bottomHalfWidth, height);
    ctx.stroke();

    // Right neon shoulder
    ctx.strokeStyle = colors.shoulderRight;
    ctx.beginPath();
    ctx.moveTo(centerX + topHalfWidth, horizonY);
    ctx.lineTo(centerX + bottomHalfWidth, height);
    ctx.stroke();

    // Center dashed lane line
    ctx.strokeStyle = colors.laneDash;
    ctx.setLineDash([18, 22]);
    ctx.beginPath();
    ctx.moveTo(centerX, horizonY + 12);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Main application coordinator for Phase 1.
 */
class FuelRaceApp {
  constructor() {
    this.canvasManager = new CanvasManager(CONFIG.canvasId);
    this.backdropRenderer = new BackdropRenderer(this.canvasManager);
    this.resolutionEl = document.getElementById(CONFIG.resolutionLabelId);
    this.dprEl = document.getElementById(CONFIG.dprLabelId);

    this.#bindEvents();
    this.#handleResize();
  }

  /**
   * @private
   */
  #bindEvents() {
    window.addEventListener("resize", () => this.#handleResize());
  }

  /**
   * @private
   */
  #handleResize() {
    this.canvasManager.resize();
    this.backdropRenderer.render();
    this.#updateTelemetry();
  }

  /**
   * @private
   */
  #updateTelemetry() {
    if (this.resolutionEl) {
      this.resolutionEl.textContent = `${this.canvasManager.width} × ${this.canvasManager.height}`;
    }
    if (this.dprEl) {
      this.dprEl.textContent = this.canvasManager.dpr.toFixed(1);
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new FuelRaceApp();
});
