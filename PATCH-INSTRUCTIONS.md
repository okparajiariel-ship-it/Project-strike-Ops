# Project Strike — Vanguard operator patch

This patch adds Vanguard as a modular procedural Three.js character. It does not use Firebase, external models, paid model-generation credits, or new npm dependencies.

## 1. Add the module

Upload `src/operators/vanguard.js` into the repository at the same path. If the `operators` folder does not exist, create it inside `src`.

## 2. Update the import in `src/main.js`

Immediately after the existing line:

```js
import * as THREE from "three";
```

add:

```js
import { createVanguardModel } from "./operators/vanguard.js";
```

## 3. Replace only the old Player block

Find this exact existing block:

```js
// Player
 const player=new THREE.Group();scene.add(player);const suitMat=mat(0x34536a),visorMat=mat(0x06131d,0x006b86,1.1);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.65,4,8),suitMat);torso.position.y=1;player.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),suitMat);head.position.y=1.75;player.add(head);
 const visor=new THREE.Mesh(new THREE.BoxGeometry(.34,.1,.08),visorMat);visor.position.set(0,1.77,-.2);player.add(visor);player.position.set(0,0,8);
```

Replace it with:

```js
// Player — Vanguard operator model (modular Three.js geometry)
 const player=new THREE.Group();scene.add(player);
 player.add(createVanguardModel(THREE));
 player.position.set(0,0,8);
```

Do not change `setView`, `updatePlayer`, `updateCamera`, movement, slide, jump, drone tagging, pause, or restart code. The model faces the existing forward direction (-Z) and is attached to the same `player` group, so the existing FPS/TPS visibility behavior remains in place.

## 4. Deploy and test

Commit both changes, allow Cloudflare to deploy, then open Project Strike and test TPS view, movement, jump, slide, FPS/TPS switching, pause, and restart. In FPS the player mesh remains hidden as before; TPS should show Vanguard.

## Scope / quality note

This is a procedural in-game model built from separate Three.js mesh parts. It is a substantial visual placeholder and a foundation for later rigging, not a sculpted, UV-unwrapped, production GLB. No gameplay or backend systems are intentionally changed.
