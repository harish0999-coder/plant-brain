// server/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");

const store = require("./lib/store");
const llm = require("./lib/llm");
const { extractFromChunk } = require("./lib/extract");
const { answerQuestion } = require("./lib/rag");
const { analyzeCompliance } = require("./lib/compliance");

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/sample-docs", express.static(path.join(__dirname, "..", "sample-docs")));

// ---------- Health ----------
app.get("/api/health", (req, res) => {
  res.json({ ok: true, demoMode: llm.DEMO_MODE, chatModel: llm.CHAT_MODEL, embedModel: llm.EMBED_MODEL });
});

// ---------- Ingestion ----------
async function extractText(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === ".pdf") {
    const data = await pdfParse(file.buffer);
    return data.text;
  }
  // treat everything else (.txt, .md, pasted content) as plain text
  return file.buffer.toString("utf-8");
}

function classifyDocType(filename, text) {
  const lower = (filename + " " + text.slice(0, 800)).toLowerCase();
  if (/(oisd|dgms|factory act|peso|regulatory reference|statutory)/.test(lower)) return "regulation";
  if (/(safety procedure|permit|hot work|confined space|\bsop\b)/.test(lower)) return "safety_procedure";
  if (/(inspection report|audit|calibration)/.test(lower)) return "inspection";
  if (/(maintenance register|work order|maintenance log|breakdown)/.test(lower)) return "maintenance";
  if (/(p&id|piping|instrumentation|drawing)/.test(lower)) return "engineering_drawing";
  return "general";
}

app.post("/api/ingest", upload.single("file"), async (req, res) => {
  try {
    let text, filename;
    if (req.file) {
      text = await extractText(req.file);
      filename = req.file.originalname;
    } else if (req.body.text && req.body.filename) {
      text = req.body.text;
      filename = req.body.filename;
    } else {
      return res.status(400).json({ error: "Provide a file upload or { text, filename } JSON body." });
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "No extractable text found in the document." });
    }

    const docType = classifyDocType(filename, text);
    const doc = store.addDocument({ filename, docType, text });

    const chunks = store.chunkText(text);
    const embeddings = await llm.embedBatch(chunks);

    for (let i = 0; i < chunks.length; i++) {
      store.addChunk({ docId: doc.id, text: chunks[i], embedding: embeddings[i] });
    }

    // entity/relation extraction for the knowledge graph (cap to first 6 chunks for speed/cost)
    for (const chunk of chunks.slice(0, 6)) {
      await extractFromChunk(chunk, doc.id, filename);
    }

    res.json({
      document: { id: doc.id, filename: doc.filename, docType: doc.docType, chunkCount: chunks.length },
      demoMode: llm.DEMO_MODE,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Ingestion failed." });
  }
});

app.get("/api/documents", (req, res) => {
  res.json({ documents: store.getDocuments() });
});

// ---------- RAG Copilot ----------
app.post("/api/query", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) return res.status(400).json({ error: "question is required" });
    const result = await answerQuestion(question);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Query failed." });
  }
});

// ---------- Knowledge Graph ----------
app.get("/api/graph", (req, res) => {
  res.json(store.getGraph());
});

// ---------- Compliance Gap Agent ----------
app.post("/api/compliance", async (req, res) => {
  try {
    let { regulationDocIds, procedureDocIds } = req.body;
    if (!regulationDocIds || !procedureDocIds) {
      // auto-pick by docType if not explicitly provided
      const docs = store.getDocuments();
      regulationDocIds = docs.filter((d) => d.docType === "regulation").map((d) => d.id);
      procedureDocIds = docs.filter((d) => ["safety_procedure", "maintenance", "inspection"].includes(d.docType)).map((d) => d.id);
    }
    const result = await analyzeCompliance(regulationDocIds, procedureDocIds);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Compliance analysis failed." });
  }
});

// ---------- Reset (demo convenience) ----------
app.post("/api/reset", (req, res) => {
  store.reset();
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Industrial Knowledge Brain API listening on http://localhost:${PORT}`);
  console.log(`Mode: ${llm.DEMO_MODE ? "DEMO_MODE (no OpenAI key — heuristic fallbacks active)" : "LIVE (OpenAI " + llm.CHAT_MODEL + ")"}`);
});
