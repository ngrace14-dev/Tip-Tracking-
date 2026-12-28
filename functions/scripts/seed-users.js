// One-time seed: copies the setup list into the pinVault collection.
//
// Usage (from the functions folder, after `npm install`):
//   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/seed-users.js seed/users.local.json
//
// seed/users.local.json is git-ignored, so real PINs never go into the repo.
// Each user is created with no Personal PIN; first sign-in sets it.
// Existing users are skipped (create() fails on a duplicate), so re-running is safe.

const fs = require("node:fs");
const path = require("node:path");
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const ROLE_TIERS = ["DEV", "ADMIN", "MANAGER", "SUPERVISOR", "TEAM SHIFT LEAD"];
const SITES = ["Red Bluff", "Redding"];

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/seed-users.js <path-to-users.json>");
  process.exit(1);
}

const users = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
if (!Array.isArray(users)) throw new Error("Setup list must be a JSON array.");

for (const u of users) {
  if (!/^\d{4}$/.test(u.adminPin)) throw new Error(`Admin PIN must be 4 digits: ${JSON.stringify(u.name)}`);
  if (!u.name || typeof u.name !== "string") throw new Error(`Missing name for PIN ${u.adminPin}`);
  if (!ROLE_TIERS.includes(u.role)) throw new Error(`Unknown role for ${u.name}: ${u.role}`);
  if (!Array.isArray(u.access) || !u.access.length || !u.access.every((s) => SITES.includes(s))) {
    throw new Error(`Invalid access for ${u.name}`);
  }
}

initializeApp({ credential: applicationDefault(), projectId: "rredco-database" });
const db = getFirestore();

(async () => {
  let created = 0;
  let skipped = 0;
  for (const u of users) {
    try {
      await db.collection("pinVault").doc(u.adminPin).create({
        name: u.name.trim(),
        role: u.role,
        access: u.access,
        personalPinHash: null,
        personalPinSalt: null,
        createdAt: FieldValue.serverTimestamp(),
      });
      created += 1;
      console.log(`created  ${u.adminPin}  ${u.name}`);
    } catch (err) {
      if (err.code === 6) {           // ALREADY_EXISTS
        skipped += 1;
        console.log(`skipped  ${u.adminPin}  ${u.name} (already exists)`);
      } else {
        throw err;
      }
    }
  }
  console.log(`Done. created=${created} skipped=${skipped}`);
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
