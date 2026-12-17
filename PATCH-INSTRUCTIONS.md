# Project Strike — Vanguard visual refinement v0.2

This update refines the existing procedural Vanguard model. It does not add weapons,
change player movement, alter drone tagging, or modify the training environment.

## Upload

Replace the existing repository file:

`src/operators/vanguard.js`

with the `src/operators/vanguard.js` file in this package.

Do not replace `src/main.js` for this model-only refinement. The current camera
framing is intentionally left unchanged.

## Changes

- Broader, smoother torso and shoulder silhouette.
- Improved separation between fabric, dark polymer and metallic armour.
- Raised collar and layered pectoral armour.
- More defined shoulder rims and inset shoulder plates.
- Additional elbow and forearm armour.
- Layered thigh protection, ankle collars and boot toe caps.
- More defined helmet brow and rear rim.
- Existing amber visor and white shoulder insignia retained.

## Test after deployment

1. Open Project Strike and select third-person view.
2. Check that Vanguard's head, shoulders, chest, hands, legs and boots render.
3. Move, sprint, slide and jump.
4. Switch to first-person and back to third-person.
5. Confirm that no controls or gameplay behavior have changed.

This remains a procedural Three.js character model. It is an improved in-game
blockout, not a production sculpt or rigged GLB asset.
