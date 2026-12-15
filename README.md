# Project Strike — Three.js rebuild (0.2.0)

Combat Training update built on the 0.1.0 Three.js foundation.

## Features
- Three.js arena, procedural player and five moving training drones.
- FPS/TPS camera toggle, keyboard movement, mobile joystick and right-side swipe look.
- Jump, target tagging, score, pause and restart.
- Training drones use fictional, non-realistic energy orbs with a visible 1.05-second warning phase and staggered cooldowns.
- Integrity and shield meters; shield absorbs incoming simulation damage and regenerates after a short delay.
- Hit flash, status feedback and simulation-failure/restart screen.
- Fixed-timestep simulation and startup error display.

## Run and build
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
npm run build
```

Vite writes the deployable site to `dist/`. For Cloudflare Pages use build command `npm run build` and output directory `dist`.
