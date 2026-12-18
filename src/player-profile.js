import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";

const COUNTRY_CODES = new Set([
  "NG","US","CA","GB","JP","KR","CN","BR","DE","FR","IN","ZA","AU","NZ",
  "MX","EG","GH","KE","TR","IT","ES","NL","SE","NO","FI","PL","SG","ID",
  "PH","TH","MY","VN","PK","BD","AR","CL","CO","SA","AE"
]);

function cleanDisplayName(value) {
  const name = String(value ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 3 || name.length > 20) {
    throw new Error("Display name must be 3–20 characters.");
  }
  if (!/^[\p{L}\p{N}_ -]+$/u.test(name)) {
    throw new Error("Display name contains unsupported characters.");
  }
  return name;
}

function cleanCountryCode(value) {
  const code = String(value ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || !COUNTRY_CODES.has(code)) {
    throw new Error("Select a supported country.");
  }
  return code;
}

/**
 * Reads the authenticated player's profile.
 * The profile document ID is always the Firebase Auth UID.
 */
export async function getPlayerProfile(uid) {
  if (!uid) throw new Error("A signed-in account is required.");
  const snapshot = await getDoc(doc(db, "players", uid));
  return snapshot.exists() ? { uid, ...snapshot.data() } : null;
}

/**
 * Creates or updates the player's basic enlistment profile.
 * Country selection is a game affiliation, not verified citizenship.
 *
 * For production, move country/faction validation and any season-lock
 * enforcement into a trusted Cloud Function before enabling country changes.
 */
export async function savePlayerProfile({ uid, displayName, countryCode, operatorId = "vanguard" }) {
  if (!uid) throw new Error("A signed-in account is required.");

  const safeName = cleanDisplayName(displayName);
  const safeCountry = cleanCountryCode(countryCode);
  const safeOperator = String(operatorId);

  if (!/^[a-z0-9_-]{2,24}$/i.test(safeOperator)) {
    throw new Error("Invalid operator selection.");
  }

  const ref = doc(db, "players", uid);
  const existing = await getDoc(ref);

  const payload = {
    displayName: safeName,
    countryCode: safeCountry,
    factionCode: safeCountry,
    operatorId: safeOperator,
    updatedAt: serverTimestamp(),
    profileVersion: 1
  };

  if (!existing.exists()) payload.createdAt = serverTimestamp();

  await setDoc(ref, payload, { merge: true });
  return { uid, ...payload };
}
