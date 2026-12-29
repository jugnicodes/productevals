// Wipes the local embedded database (.data/pg). The next `npm run dev` recreates the schema and demo seed.
// Stop the dev server first: PGlite holds a lock on the data directory.
import fs from "node:fs";
import path from "node:path";
const dir = path.join(process.cwd(), ".data", "pg");
if (!fs.existsSync(dir)) { console.log("Nothing to reset."); process.exit(0); }
try {
  fs.rmSync(dir, { recursive: true, force: true });
  console.log("Local database removed. Run `npm run dev` to recreate it with fresh demo data.");
} catch (e) {
  console.error("Could not remove .data/pg. Is the dev server still running? Stop it and retry.\n" + e.message);
  process.exit(1);
}
