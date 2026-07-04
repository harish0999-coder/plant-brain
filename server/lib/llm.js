// server/lib/llm.js
// Thin wrapper around the OpenAI API used for:
//   1. Entity/relation extraction (building the knowledge graph)
//   2. Embeddings (semantic retrieval for RAG)
//   3. Grounded answer generation with citations (the "Expert Knowledge Copilot")
//   4. Compliance gap analysis (rule-vs-procedure reasoning)
//
// DEMO_MODE: if no OPENAI_API_KEY is set, the app still runs end-to-end using
// lightweight local heuristics (keyword/regex based) instead of calling OpenAI.
// This means the prototype can always be demoed even if a key isn't available
// at judging time, but for the real submission you should run with a key set —
// the LLM-backed path is what shows the actual AI capability.

const OpenAI = require("openai");

const hasKey = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "sk-replace-with-your-key";
const DEMO_MODE = !hasKey;

const client = hasKey ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
const EMBED_MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

if (DEMO_MODE) {
  console.warn(
    "[llm] No OPENAI_API_KEY found — running in DEMO_MODE with local heuristic fallbacks.\n" +
    "      Set OPENAI_API_KEY in .env to enable real LLM-backed extraction, retrieval, and answers."
  );
}

// ---------- Embeddings ----------

// Deterministic local "embedding": bag-of-words hashed into a fixed-size vector.
// Good enough for cosine similarity over a small demo corpus when no API key is set.
function localEmbedding(text, dims = 256) {
  const vec = new Array(dims).fill(0);
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  for (const tok of tokens) {
    let hash = 0;
    for (let i = 0; i < tok.length; i++) hash = (hash * 31 + tok.charCodeAt(i)) >>> 0;
    vec[hash % dims] += 1;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

async function embed(text) {
  if (DEMO_MODE) return localEmbedding(text);
  const res = await client.embeddings.create({ model: EMBED_MODEL, input: text });
  return res.data[0].embedding;
}

async function embedBatch(texts) {
  if (DEMO_MODE) return texts.map((t) => localEmbedding(t));
  const res = await client.embeddings.create({ model: EMBED_MODEL, input: texts });
  return res.data.map((d) => d.embedding);
}

function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// ---------- Chat / JSON generation ----------

async function chatJSON(systemPrompt, userPrompt) {
  if (DEMO_MODE) return null; // caller supplies a heuristic fallback
  const res = await client.chat.completions.create({
    model: CHAT_MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  const raw = res.choices[0].message.content;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("[llm] Failed to parse JSON response:", raw);
    return null;
  }
}

async function chatText(systemPrompt, userPrompt) {
  if (DEMO_MODE) return null;
  const res = await client.chat.completions.create({
    model: CHAT_MODEL,
    temperature: 0.2,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  return res.choices[0].message.content;
}

module.exports = {
  DEMO_MODE,
  CHAT_MODEL,
  EMBED_MODEL,
  embed,
  embedBatch,
  cosineSimilarity,
  chatJSON,
  chatText,
};
