# Firestore Data Model — Initial Proposal

This is a logical schema. Collections and fields should be implemented incrementally; do not create all collections before the corresponding feature exists.

## `players/{uid}`
```json
{
  "displayName": "SampleOperator",
  "countryCode": "NG",
  "factionCode": "NG",
  "operatorId": "vanguard",
  "createdAt": "server timestamp",
  "updatedAt": "server timestamp",
  "profileVersion": 1
}
```
The document ID is the Firebase Auth UID. `countryCode` is a game-selected affiliation, not verified nationality. For the first release `factionCode` should be derived from `countryCode` by trusted application logic, not accepted as an arbitrary client-supplied value.

## `squads/{squadId}`
```json
{
  "leaderUid": "auth-uid",
  "memberUids": ["uid-1", "uid-2"],
  "memberCount": 2,
  "status": "forming",
  "createdAt": "server timestamp",
  "updatedAt": "server timestamp"
}
```
Membership mutations must be performed by trusted backend logic or transactions that validate capacity and uniqueness. A Firestore array alone is not sufficient to prevent race conditions.

## `squadInvites/{inviteId}`
```json
{
  "squadId": "squad-id",
  "inviterUid": "auth-uid",
  "inviteeUid": "auth-uid",
  "status": "pending",
  "createdAt": "server timestamp",
  "expiresAt": "timestamp"
}
```

## `matches/{matchId}`
```json
{
  "roomId": "server-room-id",
  "participantUids": ["uid-1", "uid-2"],
  "status": "queued",
  "createdAt": "server timestamp",
  "completedAt": null,
  "resultRef": null
}
```
The browser must not write authoritative results.

## `campaigns/{campaignId}`
```json
{
  "name": "Season One",
  "status": "scheduled",
  "startsAt": "timestamp",
  "endsAt": "timestamp",
  "rulesVersion": 1
}
```

## `campaignScores/{campaignId_countryCode}`
```json
{
  "campaignId": "season-one",
  "countryCode": "NG",
  "validatedScore": 0,
  "eligibleMatches": 0,
  "updatedAt": "server timestamp"
}
```
Write access is server-only.
