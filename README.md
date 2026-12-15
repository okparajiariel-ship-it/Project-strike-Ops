# Project Strike — Three.js rebuild (0.1.0)

This is a clean rebuild. It uses **Three.js from the npm package**, bundled by Vite. The browser does not fetch Three.js from a CDN at runtime, and the renderer creates its own WebGL context.

## Included in this foundation
- Real Three.js scene, arena geometry, lighting, fog and moving training drones.
- FPS camera and switchable TPS follow camera.
- Keyboard movement, mobile virtual joystick, right-side swipe-look.
- Jump, target tagging, score, pause and restart.
- Fixed-timestep gameplay update.
- Visible startup error screen with the actual exception and stack trace.
- Mobile-first landscape-friendly HUD and safe-area spacing.

## Run locally
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```
Vite writes the deployable site to `dist/`.

## Cloudflare Pages settings
Connect this project to a Git repository and set:
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` (project root)

Do not upload the source folder as if it were a finished static build. Cloudflare must run the build command so Vite bundles Three.js into `dist/`.

## Important
This is the first playable foundation, not the finished game. It uses procedural placeholder geometry. Character models, weapon-like props, bot projectiles, damage/shields, modes, settings and visual polish should be added only after this baseline has been confirmed working on the target phone.
