// server/lib/extract.js
// "Universal Document Ingestion & Knowledge Graph Agent"
// Extracts entities (equipment tags, personnel, regulatory references, dates,
// process parameters) and relations from a document chunk, then upserts them
// into the in-memory knowledge graph.

const { chatJSON } = require("./llm");
const store = require("./store");

const SYSTEM_PROMPT = `You are an industrial knowledge-graph extraction agent for heavy-industry
documents (engineering drawings, maintenance records, safety procedures, inspection reports,
regulatory submissions). Given a chunk of document text, extract:
- entities: equipment tags (e.g. "V-101", "Coke Oven Battery 3"), personnel/roles, regulatory
  references (e.g. "OISD-118", "Factory Act Sec.21"), locations/zones, and process parameters.
- relations: short factual triples connecting two entities, e.g.
  { "source": "V-101", "sourceType": "equipment", "target": "OISD-118", "targetType": "regulation", "relation": "must_comply_with" }

Return strict JSON only, in this shape:
{
  "entities": [{ "label": "string", "type": "equipment|personnel|regulation|location|parameter|date" }],
  "relations": [{ "source": "string", "sourceType": "string", "target": "string", "targetType": "string", "relation": "string" }]
}
Keep labels short and normalized (no full sentences). If nothing relevant is found, return empty arrays.`;

// Heuristic fallback (DEMO_MODE / no API key): regex-based entity spotting.
function heuristicExtract(text) {
  const entities = [];
  const relations = [];

  const equipmentRe = /\b([A-Z]{1,4}-\d{2,4}[A-Z]?)\b/g;
  const regRe = /\b(OISD[-\s]?\d+|DGMS[-\s]?[\w\d]+|Factory Act[\w.\s]*\d*|PESO[-\s]?[\w\d]*)\b/gi;
  const dateRe = /\b(\d{1,2}[\/\-][\d]{1,2}[\/\-]\d{2,4}|\b\d{4}\b)\b/g;

  let m;
  const seen = new Set();
  while ((m = equipmentRe.exec(text))) {
    if (!seen.has(m[1])) { entities.push({ label: m[1], type: "equipment" }); seen.add(m[1]); }
  }
  while ((m = regRe.exec(text))) {
    const label = m[1].trim();
    if (!seen.has(label)) { entities.push({ label, type: "regulation" }); seen.add(label); }
  }
  while ((m = dateRe.exec(text))) {
    const label = m[1].trim();
    if (!seen.has(label)) { entities.push({ label, type: "date" }); seen.add(label); }
  }

  // naive relation: link first equipment found to first regulation found in the same chunk
  const equip = entities.find((e) => e.type === "equipment");
  const reg = entities.find((e) => e.type === "regulation");
  if (equip && reg) {
    relations.push({
      source: equip.label, sourceType: "equipment",
      target: reg.label, targetType: "regulation",
      relation: "referenced_with",
    });
  }
  return { entities, relations };
}

async function extractFromChunk(chunkText, docId, docLabel) {
  let result = await chatJSON(SYSTEM_PROMPT, chunkText.slice(0, 4000));
  if (!result) result = heuristicExtract(chunkText);

  // always anchor entities to the source document
  for (const ent of result.entities || []) {
    store.addEdge(docLabel, "document", ent.label, ent.type, "mentions", docId);
  }
  for (const rel of result.relations || []) {
    store.addEdge(rel.source, rel.sourceType, rel.target, rel.targetType, rel.relation, docId);
  }
  return result;
}

module.exports = { extractFromChunk, heuristicExtract };
