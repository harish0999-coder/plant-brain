// server/seed.js
// Convenience script: ingests the sample-docs/ corpus into a running instance
// of the server via its own HTTP API. Run `npm start` in one terminal, then
// `npm run seed` in another to populate the demo corpus before judging/demo.

const fs = require("fs");
const path = require("path");

const BASE_URL = process.env.SEED_BASE_URL || "http://localhost:4000";
const DOCS_DIR = path.join(__dirname, "..", "sample-docs");

async function ingestFile(filename) {
  const filePath = path.join(DOCS_DIR, filename);
  const text = fs.readFileSync(filePath, "utf-8");
  const res = await fetch(`${BASE_URL}/api/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, filename }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Failed to ingest ${filename}: ${json.error}`);
  console.log(`Ingested ${filename} -> ${json.document.chunkCount} chunks, type=${json.document.docType}`);
}

async function main() {
  const files = fs.readdirSync(DOCS_DIR).filter((f) => f.endsWith(".txt") || f.endsWith(".pdf"));
  console.log(`Seeding ${files.length} sample documents into ${BASE_URL} ...`);
  for (const f of files) {
    await ingestFile(f);
  }
  console.log("Seed complete. Try asking the copilot something like:");
  console.log('  "Does our current COB-3 access procedure meet OISD-118 confined space requirements?"');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
