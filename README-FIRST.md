# Project Strike Ops — Rebuild Stage 1 Starter Pack

Target branch: `Rebuild` (capital R)  
Current baseline commit inspected: `9ec6a57a49f2c1091277aa63816797d4cde1c180`

## What this pack contains
- Rebuild architecture and milestone plan.
- Firebase data model and security baseline.
- A Stage 1 account/profile service module.
- A repair note for the current JavaScript build blocker.

## Important
This is a starter pack, not a completed deployment. The files have not been committed to your GitHub repository and the new account flow is not yet wired into the game screen. Apply them to the `Rebuild` branch only.

The existing `src/main.js` has a block of prose accidentally embedded in the JavaScript source near the `blocked()` function. Remove that prose block before testing the Vite build. Do not delete the actual gameplay functions around it.

## Recommended first steps
1. Download and extract this ZIP.
2. In GitHub, open `okparajiariel-ship-it/Project-strike-Ops`.
3. Select branch `Rebuild`.
4. Add the documentation files at the repository root and `docs/` folder.
5. Add `src/services/player-profile.js`.
6. Add `firestore/firestore.rules` as a reference file. Publish rules through Firebase Console only after reviewing them.
7. Repair the embedded prose in `src/main.js`.
8. Run `npm install`, then `npm run build`.

Do not put real personal data into test accounts. Use fictional display names while prototyping.
