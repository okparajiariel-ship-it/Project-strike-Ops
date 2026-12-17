# Project Strike v0.3 patch

This patch contains two replacement/append files:

1. `src/operators/vanguard.js` — replacement procedural Vanguard model. It keeps the existing `createVanguardModel(THREE)` export and the same feet-level pivot, so `src/main.js` does not need to change.
2. `src/style.css` — this is an ADD-ON stylesheet, not a replacement for the existing full stylesheet. Append its rules to the bottom of your existing `src/style.css` (or copy the rules at the end).

## Apply from GitHub on mobile

- Open `src/operators/vanguard.js` in your repository and replace its entire contents with the file in this patch.
- Open `src/style.css` and append the contents of the patch's `src/style.css` to the bottom. Do not erase the existing stylesheet.
- Commit both changes. Cloudflare should redeploy automatically.
- Test first in portrait mode, then landscape. Confirm movement, sprint, slide, FPS/TPS, jump, tag, pause and restart still work.

No changes to `main.js`, `package.json`, Firebase or backend configuration are required.

## Three.js archive findings

The uploaded archive contains `GLTFLoader`, `SkeletonUtils`, `AnimationMixer`, and GLTF/skinning examples. These are relevant for a later rigged GLB operator pipeline. This patch deliberately does not add loader imports or change the runtime dependency: the current Vanguard remains a procedural mesh model, not a skinned/animated GLB.
