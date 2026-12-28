// Adds one user to the pinVault users list on rredco-database.
// The person then sets their own Personal PIN the first time they sign in.
//
// Usage (from the functions folder):
//   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/add-user.js <adminPin> "<name>" "<role>" "<sites>"
// Example:
//   node scripts/add-user.js 432109 "Jane D." "TEAM SHIFT LEAD" "Redding"
//   Sites: "Red Bluff", "Redding", or "Red Bluff,Redding"

const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const ROLES = ["DEV", "ADMIN", "MANAGER", "SUPERVISOR", "TEAM SHIFT LEAD"];
const SITES = ["Red Bluff", "Redding"];

const [adminPin, name, role, sitesArg] = process.argv.slice(2);
const fail = (msg) => { console.error(msg); process.exit(1); };

if (!adminPin || !name || !role || !sitesArg) {
  fail('Usage: node scripts/add-user.js <adminPin> "<name>" "<role>" "<sites>"');
}
if (!/^\d{6}$/.test(adminPin)) fail("Admin PIN must be exactly 6 digits.");
if (!name.trim() || name.trim().length > 60) fail("Name is required (up to 60 characters).");
if (!ROLES.includes(role)) fail(`Role must be one of: ${ROLES.join(", ")}`);
const access = [...new Set(sitesArg.split(",").map((s) => s.trim()).filter(Boolean))];
if (!access.length || !access.every((s) => SITES.includes(s))) {
  fail(`Sites must be from: ${SITES.join(", ")}`);
}

initializeApp({ credential: applicationDefault(), projectId: "rredco-database" });
const db = getFirestore();

(async () => {
  try {
    // create() fails if the Admin PIN is already used, so nobody gets overwritten.
    await db.collection("pinVault").doc(adminPin).create({
      name: name.trim(),
      role,
      access,
      personalPinHash: null,
      personalPinSalt: null,
      createdAt: FieldValue.serverTimestamp(),
    });
    console.log(`Added ${name.trim()} (${role}, ${access.join(", ")}). They set a Personal PIN on first sign-in.`);
    process.exit(0);
  } catch (err) {
    if (err.code === 6) fail(`Admin PIN ${adminPin} is already in use. Choose another.`);
    throw err;
  }
})().catch((err) => fail(err.message || String(err)));
