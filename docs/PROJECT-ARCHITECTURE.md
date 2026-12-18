# Project Strike Ops — Architecture Baseline

## Product definition
Project Strike Ops is a fictional, country-affiliated military-themed multiplayer game. A player's chosen country determines their in-game faction identity. This is a game affiliation only; it is not citizenship verification and does not represent real-world conflict.

Players enlist in a special-operations division. Squads contain exactly four human players. The game supports both automatic squad assignment and player-created/invited squads, first-person and third-person camera modes, individual competitive matches, and persistent fictional campaigns.

## Technical baseline
- Web client: Vite + Three.js r187.
- Identity: Firebase Authentication.
- Durable player/social/campaign data: Cloud Firestore.
- Trusted operations: Firebase Cloud Functions or a separate authenticated backend.
- Real-time match simulation: authoritative WebSocket game server.
- Static delivery: any suitable HTTPS static host; deployment is out of scope until the prototype is approved.

Firestore is not the real-time simulation transport. Do not write player transforms, projectile positions, or per-frame state to Firestore.

## Trust boundaries
The browser is untrusted. It may request an action but must not decide:
- match winners or final scores;
- campaign standings;
- rewards, unlocks, or progression grants;
- squad ownership or privileged membership changes;
- country changes during a locked campaign season.

The authoritative match server validates simulation outcomes. Trusted backend functions validate membership, campaign eligibility, and durable score updates.

## Country affiliation
- Store ISO 3166-1 alpha-2 country codes, e.g. `NG`, `US`, `JP`.
- Store a display label separately or derive it from a maintained country list.
- Country choice is a game preference, not proof of citizenship.
- Do not collect identity documents for faction assignment.
- Permit country changes only under an explicit season-transfer policy.

## Player invariants
- One authenticated account maps to one player profile.
- One active country affiliation per player.
- One active squad per player.
- A squad has no more than four human members.
- A player may be in no more than one active match.
- Bots are limited to training modes in the initial release.

## Match and campaign model
The first playable multiplayer release should use small, bounded match rooms. A campaign is a persistent fictional competition whose scoring rules are published in advance. Country standings are game standings, not statements about actual countries or armed forces.

## Privacy and community safety
Collect only data required for gameplay. Provide reporting, blocking, rate limits, and moderation controls before enabling public communication. Keep chat disabled until moderation and abuse-handling workflows exist. Do not add voice chat in the first release.

## Explicit non-goals for initial release
- persistent open world;
- real-world military operations or real conflict simulation;
- voice chat;
- player-to-player trading;
- large-scale AI battlefield simulation;
- ranked seasonal ladder before authoritative match validation is stable.
