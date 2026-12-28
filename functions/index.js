// Tip Tracker PIN service (Cloud Functions, 2nd gen).
//
// PINs live in the locked `pinVault` collection, which clients cannot read (see firestore.rules).
// The browser only talks to the callable functions below. Each function returns the user's
// name, role and site access, never a PIN.
//
// Sign-in uses a Firebase custom token whose uid is `user_<adminPin>`. Later admin calls read
// the caller's role from pinVault, so a role change takes effect at once.

const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const crypto = require("node:crypto");

initializeApp();
setGlobalOptions({ region: "us-central1", maxInstances: 10 });

const db = getFirestore();

const VAULT = "pinVault";
const ATTEMPTS = "pinAttempts";
const MAX_FAILS = 5;                    // failed PIN checks before a lockout
const LOCK_MS = 15 * 60 * 1000;         // lockout length
const ROLE_TIERS = { DEV: 50, ADMIN: 40, MANAGER: 30, SUPERVISOR: 20, "TEAM SHIFT LEAD": 10 };
const SITES = ["Red Bluff", "Redding"];
const PIN6 = /^\d{6}$/;   // Admin PIN (identifier)
const PIN4 = /^\d{4}$/;   // Personal PIN (secret)
const DENIED = "Access denied. Check your PIN and try again.";

// ---------- helpers ----------

function requireAuth(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  return request.auth.uid;
}

function requireSixDigits(value) {
  if (typeof value !== "string" || !PIN6.test(value)) {
    throw new HttpsError("invalid-argument", "Admin PINs must be exactly 6 digits.");
  }
}

function requireFourDigits(value) {
  if (typeof value !== "string" || !PIN4.test(value)) {
    throw new HttpsError("invalid-argument", "PINs must be exactly 4 digits.");
  }
}

function hashPin(pin, saltHex) {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : crypto.randomBytes(16);
  const hash = crypto.scryptSync(pin, salt, 32, { N: 16384, r: 8, p: 1 });
  return { hash: hash.toString("hex"), salt: salt.toString("hex") };
}

function personalPinMatches(pin, user) {
  const { hash } = hashPin(pin, user.personalPinSalt);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(user.personalPinHash, "hex"));
}

// Rate limiting: one counter per admin PIN (blocks guessing a given account from any device)
// and one per anonymous uid (slows a single browser). Anonymous uids are cheap to create,
// so the per-PIN counter is the one that matters.
async function assertNotLocked(keys) {
  const now = Date.now();
  const snaps = await db.getAll(...keys.map((k) => db.collection(ATTEMPTS).doc(k)));
  for (const s of snaps) {
    const d = s.data();
    if (d && d.lockedUntil && d.lockedUntil > now) {
      const mins = Math.ceil((d.lockedUntil - now) / 60000);
      throw new HttpsError("resource-exhausted", `Too many failed attempts. Try again in ${mins} minute(s).`);
    }
  }
}

async function recordFailure(keys) {
  const now = Date.now();
  await Promise.all(keys.map((k) => db.runTransaction(async (t) => {
    const ref = db.collection(ATTEMPTS).doc(k);
    const s = await t.get(ref);
    const d = s.exists ? s.data() : {};
    let count = d.count || 0;
    if (d.lockedUntil && d.lockedUntil <= now) count = 0;   // previous lock has expired
    count += 1;
    const update = { count, updatedAt: now };
    if (count >= MAX_FAILS) {
      update.lockedUntil = now + LOCK_MS;
      update.count = 0;
    }
    t.set(ref, update, { merge: true });
  })));
}

async function clearFailures(keys) {
  await Promise.all(keys.map((k) => db.collection(ATTEMPTS).doc(k).delete()));
}

async function startSession(adminPin, user) {
  const customToken = await getAuth().createCustomToken(`user_${adminPin}`, { role: user.role });
  return {
    status: "ok",
    customToken,
    user: { adminPin, name: user.name, role: user.role, access: user.access },
  };
}

// Reads the caller's session (uid `user_<adminPin>`) and their current role from the vault.
async function requireSession(request) {
  const uid = requireAuth(request);
  if (!uid.startsWith("user_")) throw new HttpsError("permission-denied", "Sign in to manage users.");
  const adminPin = uid.slice(5);
  const s = await db.collection(VAULT).doc(adminPin).get();
  if (!s.exists) throw new HttpsError("permission-denied", "Your session is no longer valid. Sign in again.");
  const user = s.data();
  return { adminPin, user, tier: ROLE_TIERS[user.role] || 0 };
}

function validateUserFields({ name, role, access }) {
  if (typeof name !== "string" || !name.trim() || name.trim().length > 60) {
    throw new HttpsError("invalid-argument", "Enter a name (up to 60 characters).");
  }
  if (!Object.prototype.hasOwnProperty.call(ROLE_TIERS, role)) {
    throw new HttpsError("invalid-argument", "Unknown role.");
  }
  if (!Array.isArray(access) || access.length === 0 || !access.every((s) => SITES.includes(s))) {
    throw new HttpsError("invalid-argument", "Choose at least one valid site.");
  }
  return { name: name.trim(), role, access: [...new Set(access)] };
}

// ---------- sign-in ----------

// Step 1 of sign-in. Returns one of:
//   { status: "ok", customToken, user }           credentials accepted
//   { status: "setup_required", name }            first-time user, call setupPersonalPin next
//   { status: "personal_pin_required" }           enter the 10-digit sign-in PIN
exports.verifyLogin = onCall(async (request) => {
  const uid = requireAuth(request);
  const { adminPin, personalPin } = request.data || {};
  requireSixDigits(adminPin);
  if (personalPin != null) requireFourDigits(personalPin);

  const keys = [`admin_${adminPin}`, `uid_${uid}`];
  await assertNotLocked(keys);

  const ref = db.collection(VAULT).doc(adminPin);
  const snap = await ref.get();
  if (!snap.exists) {
    await recordFailure(keys);
    throw new HttpsError("permission-denied", DENIED);
  }
  const user = snap.data();

  if (!user.personalPinHash) {
    return { status: "setup_required", name: user.name };
  }
  if (!personalPin) {
    return { status: "personal_pin_required" };
  }
  if (!personalPinMatches(personalPin, user)) {
    await recordFailure(keys);
    throw new HttpsError("permission-denied", DENIED);
  }
  await clearFailures(keys);
  return startSession(adminPin, user);
});

// First-time setup: sets the Personal PIN once. Refuses if one is already set.
exports.setupPersonalPin = onCall(async (request) => {
  const uid = requireAuth(request);
  const { adminPin, personalPin } = request.data || {};
  requireSixDigits(adminPin);
  requireFourDigits(personalPin);

  const keys = [`admin_${adminPin}`, `uid_${uid}`];
  await assertNotLocked(keys);

  const ref = db.collection(VAULT).doc(adminPin);
  let user;
  try {
    await db.runTransaction(async (t) => {
      const s = await t.get(ref);
      if (!s.exists) throw new HttpsError("permission-denied", DENIED);
      const d = s.data();
      if (d.personalPinHash) {
        throw new HttpsError("failed-precondition", "A Personal PIN is already set. Sign in with it.");
      }
      const { hash, salt } = hashPin(personalPin);
      t.update(ref, { personalPinHash: hash, personalPinSalt: salt, personalPinSetAt: FieldValue.serverTimestamp() });
      user = d;
    });
  } catch (err) {
    if (err instanceof HttpsError && err.code === "permission-denied") await recordFailure(keys);
    throw err;
  }
  await clearFailures(keys);
  return startSession(adminPin, user);
});

// DEV authorization for data-clearing actions. Needs a DEV account's full 10-digit PIN (6-digit Admin PIN + 4-digit Personal PIN).
exports.verifyDevPin = onCall(async (request) => {
  const uid = requireAuth(request);
  const { adminPin, personalPin } = request.data || {};
  requireSixDigits(adminPin);
  requireFourDigits(personalPin);

  const keys = [`admin_${adminPin}`, `uid_${uid}`];
  await assertNotLocked(keys);

  const snap = await db.collection(VAULT).doc(adminPin).get();
  const user = snap.exists ? snap.data() : null;
  if (!user || !user.personalPinHash || !personalPinMatches(personalPin, user)) {
    await recordFailure(keys);
    throw new HttpsError("permission-denied", "Invalid DEV PIN. Data clearing requires DEV authorization.");
  }
  if (user.role !== "DEV") {
    throw new HttpsError("permission-denied", "Data clearing requires DEV authorization.");
  }
  await clearFailures(keys);
  return { ok: true, name: user.name };
});

// ---------- user administration (requires a session) ----------

exports.listUsers = onCall(async (request) => {
  await requireSession(request);
  const snap = await db.collection(VAULT).get();
  const users = {};
  snap.forEach((d) => {
    const x = d.data();
    users[d.id] = { name: x.name, role: x.role, access: x.access, hasPersonalPin: !!x.personalPinHash };
  });
  return { users };
});

exports.saveUser = onCall(async (request) => {
  const session = await requireSession(request);
  const { editingPin, pin } = request.data || {};
  requireSixDigits(pin);
  if (editingPin != null) requireSixDigits(editingPin);
  const fields = validateUserFields(request.data || {});

  if (ROLE_TIERS[fields.role] >= session.tier) {
    throw new HttpsError("permission-denied", "You cannot assign a role equal to or higher than your own clearance.");
  }

  const newRef = db.collection(VAULT).doc(pin);
  await db.runTransaction(async (t) => {
    if (editingPin) {
      const oldRef = db.collection(VAULT).doc(editingPin);
      const oldSnap = await t.get(oldRef);            // reads first, then writes
      if (!oldSnap.exists) throw new HttpsError("not-found", "User not found.");
      const old = oldSnap.data();
      if ((ROLE_TIERS[old.role] || 0) >= session.tier) {
        throw new HttpsError("permission-denied", "You cannot edit a user with equal or higher clearance.");
      }
      if (pin !== editingPin) {
        const newSnap = await t.get(newRef);
        if (newSnap.exists) throw new HttpsError("already-exists", "This PIN is already in use by another account.");
        t.delete(oldRef);
        t.set(newRef, { ...old, ...fields });        // personal PIN hash and salt carry over
      } else {
        t.update(oldRef, fields);
      }
    } else {
      const newSnap = await t.get(newRef);
      if (newSnap.exists) throw new HttpsError("already-exists", "This PIN is already in use by another account.");
      t.set(newRef, {
        ...fields,
        personalPinHash: null,
        personalPinSalt: null,
        createdAt: FieldValue.serverTimestamp(),
      });
    }
  });
  return { ok: true };
});

exports.removeUser = onCall(async (request) => {
  const session = await requireSession(request);
  const { pin } = request.data || {};
  requireSixDigits(pin);
  const ref = db.collection(VAULT).doc(pin);
  const s = await ref.get();
  if (!s.exists) throw new HttpsError("not-found", "User not found.");
  if ((ROLE_TIERS[s.data().role] || 0) >= session.tier) {
    throw new HttpsError("permission-denied", "You cannot remove a user with equal or higher clearance.");
  }
  await ref.delete();
  return { ok: true };
});

exports.resetPersonalPin = onCall(async (request) => {
  const session = await requireSession(request);
  const { pin } = request.data || {};
  requireSixDigits(pin);
  const ref = db.collection(VAULT).doc(pin);
  const s = await ref.get();
  if (!s.exists) throw new HttpsError("not-found", "User not found.");
  if ((ROLE_TIERS[s.data().role] || 0) > session.tier) {
    throw new HttpsError("permission-denied", "You cannot reset a user with higher clearance.");
  }
  await ref.update({ personalPinHash: null, personalPinSalt: null });
  return { ok: true, name: s.data().name };
});

exports.resetAllPersonalPins = onCall(async (request) => {
  const session = await requireSession(request);
  if (session.tier < ROLE_TIERS.ADMIN) {
    throw new HttpsError("permission-denied", "Only Admin or Dev users can reset all Personal PINs.");
  }
  const snap = await db.collection(VAULT).where("personalPinHash", "!=", null).get();
  const batch = db.batch();
  snap.forEach((d) => batch.update(d.ref, { personalPinHash: null, personalPinSalt: null }));
  await batch.commit();
  return { ok: true, count: snap.size };
});
