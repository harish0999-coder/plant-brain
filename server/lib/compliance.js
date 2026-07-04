// server/lib/compliance.js
// "Quality & Regulatory Compliance Intelligence" agent (scoped down for the prototype):
// compares ingested procedure/inspection documents against ingested regulatory
// reference documents and flags likely compliance gaps, with source citations.

const { chatJSON, DEMO_MODE } = require("./llm");
const store = require("./store");

const SYSTEM_PROMPT = `You are a regulatory compliance intelligence agent for Indian heavy industry
(standards: OISD, DGMS, Factory Act, PESO). You are given:
1. One or more REGULATORY reference excerpts
2. One or more PROCEDURE / INSPECTION excerpts from a specific facility

Identify concrete compliance gaps: places where the procedure excerpt appears to fall short of,
contradict, or omit something required by the regulatory excerpt. For each gap, give a short title,
a 1-2 sentence explanation, a severity (high|medium|low), and which excerpt numbers it draws on.

Return strict JSON only:
{ "gaps": [{ "title": "string", "explanation": "string", "severity": "high|medium|low", "sources": [1,2] }] }
If no gaps are evident, return { "gaps": [] }.`;

function heuristicGaps(regChunks, procChunks) {
  // Very simple fallback: flag if a procedure chunk mentions a hazard keyword
  // without mentioning a regulation/permit keyword nearby.
  const hazardWords = /(gas|confined space|hot work|pressure|explosion|chemical)/i;
  const controlWords = /(permit|ppe|isolation|lockout|ventilation|monitor)/i;
  const gaps = [];
  procChunks.forEach((c, i) => {
    if (hazardWords.test(c.chunk.text) && !controlWords.test(c.chunk.text)) {
      gaps.push({
        title: "Hazard mentioned without explicit control measure",
        explanation: "This procedure excerpt references a hazard condition but does not explicitly mention a permit, isolation, ventilation, or monitoring control in the same passage.",
        severity: "medium",
        sources: [i + 1],
      });
    }
  });
  return gaps;
}

async function analyzeCompliance(regulationDocIds, procedureDocIds) {
  const regChunks = store.allChunks().filter((c) => regulationDocIds.includes(c.docId)).slice(0, 6);
  const procChunks = store.allChunks().filter((c) => procedureDocIds.includes(c.docId)).slice(0, 6);

  if (regChunks.length === 0 || procChunks.length === 0) {
    return { gaps: [], note: "Need at least one regulatory document and one procedure/inspection document ingested.", demoMode: DEMO_MODE };
  }

  const docs = store.getDocuments();
  const labelChunk = (c, i) => {
    const doc = docs.find((d) => d.id === c.docId);
    return `[Excerpt ${i + 1} — ${doc ? doc.filename : c.docId}]\n${c.text}`;
  };

  const regText = regChunks.map((c, i) => labelChunk(c, i)).join("\n\n");
  const procText = procChunks.map((c, i) => labelChunk(c, i + regChunks.length)).join("\n\n");

  const result = await chatJSON(
    SYSTEM_PROMPT,
    `REGULATORY EXCERPTS:\n${regText}\n\nPROCEDURE/INSPECTION EXCERPTS:\n${procText}`
  );

  if (result && result.gaps) {
    return { gaps: result.gaps, demoMode: DEMO_MODE };
  }

  return { gaps: heuristicGaps(regChunks, procChunks.map((c) => ({ chunk: c }))), demoMode: true };
}

module.exports = { analyzeCompliance };
