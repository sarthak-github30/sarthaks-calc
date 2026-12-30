// Makes new unlock codes.
//   node tools/make-codes.mjs 20
// - Prints the new codes and adds them to tools/codes-private.txt (NOT uploaded to GitHub).
// - Adds only their scrambled (SHA-256) form to assets/js/codes.js, which the website uses.
// Give one code to each person after you see their ₹100 payment in your UPI app.
import crypto from "node:crypto";
import fs from "node:fs";

const n = Math.min(Number(process.argv[2]) || 10, 500);
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I mix-ups
const SALT = "sarthaks-calc:";
const sha = (s) => crypto.createHash("sha256").update(SALT + s).digest("hex");

const file = "assets/js/codes.js";
const existing = fs.existsSync(file) ? [...fs.readFileSync(file, "utf8").matchAll(/"([0-9a-f]{64})"/g)].map((m) => m[1]) : [];

const codes = [];
while (codes.length < n) {
  const bytes = crypto.randomBytes(8);
  const code = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  codes.push(code.slice(0, 4) + "-" + code.slice(4));
}

const hashes = [...existing, ...codes.map((c) => sha(c.replace("-", "")))];
fs.writeFileSync(file,
  "// Scrambled unlock codes (SHA-256). Made by tools/make-codes.mjs, do not edit by hand.\n" +
  "window.UNLOCK_CODES = new Set([\n" + hashes.map((h) => `  "${h}",`).join("\n") + "\n]);\n");

const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
fs.appendFileSync("tools/codes-private.txt", `# ${stamp}\n` + codes.join("\n") + "\n");

console.log(`Made ${n} new codes (${hashes.length} in total on the site):\n`);
console.log(codes.join("\n"));
console.log("\nSaved in tools/codes-private.txt. Commit and push assets/js/codes.js to activate them.");
