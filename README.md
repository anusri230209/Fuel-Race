# FUEL RUSH — Arcade Racing

High-octane 2D top-down arcade racing game built with HTML5 Canvas, CSS3, and Vanilla JavaScript with synthesized Web Audio SFX & synthwave music.

## Features
- **Animated Main Menu & Neon Garage**: 60 FPS perspective neon highway, 4 selectable supercars (`APEX VORTEX`, `SOLAR FURY`, `PHANTOM ZERO`, `EMERALD VIPER`) with unique stats and `localStorage` persistence.
- **4 Worlds / 20 Progressive Levels**:
  1. **Neon Metropolis** (1–5): *First Drive*, *Traffic Rush*, *Split Roads*, *Rain Storm*, *Desert Dash*
  2. **Solar Canyon** (6–10): *Night Chase*, *Mountain Climb*, *Forest Run*, *Bridge Breaker*, *Snow Drift*
  3. **Glacier Circuit** (11–15): *Volcano Run*, *Neon Highway*, *Coastal Escape*, *Factory Zone*, *Thunder Road*
  4. **Volcanic Apex** (16–20): *Cyber City*, *Skyway*, *Collapse Zone*, *Final Countdown*, *Ultimate Fuel Rush*
- **Core Gameplay**:
  - Smooth steering (`←`/`→` or `A`/`D`), acceleration/braking (`↑`/`↓` or `W`/`S`), drifting (`Space`/`Shift`), and Nitro Boost (`N`/`E`) + responsive multi-touch mobile pedals.
  - Magnetic fuel canisters, risky branching side routes (`2X` fuel & bonus points), dynamic traffic & hazards, 3-life HUD, and animated finish lines.

## Local Development
Open `index.html` directly in any modern browser, or serve statically:
```bash
npx serve .
```

## Deploy to Vercel / GitHub
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com) — no build step required (static root with `vercel.json`).
