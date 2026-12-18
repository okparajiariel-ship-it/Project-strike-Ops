# Stage 1 Integration Notes

The service module in `src/services/player-profile.js` is intentionally separate from the existing Three.js training loop.

It exports:
- `getPlayerProfile(uid)`
- `savePlayerProfile({ uid, displayName, countryCode, operatorId })`

The current repository already has `src/firebase.js` exporting `auth` and `db`. Firebase Authentication UI should use `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, and `onAuthStateChanged` from `firebase/auth`.

Recommended UI sequence:
1. User creates account or signs in.
2. `onAuthStateChanged` resolves the session.
3. Call `getPlayerProfile(user.uid)`.
4. If no profile exists, show enlistment form.
5. Save display name, country code, and operator selection with `savePlayerProfile`.
6. Show the faction label based on the selected country code.

Do not yet integrate squad, matchmaking, or campaign writes from the client. Those require trusted backend operations.

The country code allow-list in the starter service is intentionally small for a first prototype. Replace it with a complete maintained ISO 3166-1 alpha-2 list before broad testing.
