# Rebuild Roadmap and Acceptance Criteria

## Stage 0 — Repository and build integrity
- Preserve the existing `Rebuild` branch and keep `main` untouched.
- Remove accidental prose from `src/main.js`.
- Confirm `npm install` and `npm run build`.
- Keep existing training features operational during the transition.

Acceptance: clean Vite production build; no change to `main`.

## Stage 1 — Enlistment
- Registration, login, logout, and session restoration with Firebase Auth.
- Country picker with search and ISO country codes.
- Persistent player profile.
- Faction identity derived from the saved country code.
- Mobile-first enlistment screen and desktop-compatible layout.

Acceptance: a test account can register, select a country, sign out, sign in again, and see the same saved profile.

## Stage 2 — Social and squads
- Player search with privacy controls.
- Friend requests, blocking, and reporting.
- Create squad, invite, accept, decline, leave, and disband.
- Four member slots, leader permissions, ready state.
- Automatic squad fill queue.
- Server-side enforcement of one active squad per player and four members maximum.

Acceptance: four separate test accounts can form one squad; a fifth cannot join; no account can be in two active squads.

## Stage 3 — Matchmaking and lobby
- Queue eligibility checks.
- Match room allocation.
- Lobby roster and ready checks.
- Reconnect and timeout handling.

Acceptance: valid squads can enter a lobby and invalid/duplicate queue requests are rejected.

## Stage 4 — Authoritative multiplayer foundation
- Dedicated WebSocket server.
- Server-owned movement validation and match lifecycle.
- Snapshot replication and interpolation.
- Disconnect/reconnect handling.
- Server-validated results.

Acceptance: clients cannot submit arbitrary match results or campaign scores.

## Stage 5 — First polished game mode
- One optimized map.
- One fictional objective mode.
- FPS/TPS parity.
- Operator movement and animation.
- Mobile HUD and desktop controls.
- Performance profiling on mid-range mobile hardware.

Acceptance: stable complete match loop on target mobile devices.

## Stage 6 — Persistent campaigns
- Campaign seasons and country affiliations.
- Eligibility and participation rules.
- Trusted score aggregation.
- Campaign history and standings.

Acceptance: standings are reproducible from validated match records.

## Stage 7 — Release readiness
- Moderation/report/block tools.
- Load, abuse, and security testing.
- Crash and performance monitoring.
- Privacy policy and account deletion process.
- Controlled release.
