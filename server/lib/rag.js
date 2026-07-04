// server/lib/rag.js
// "Expert Knowledge Copilot" — RAG over the ingested document corpus, with
// source citations and a confidence score derived from retrieval similarity.

const { embed, cosineSimilarity, chatText, DEMO_MODE } = require("./llm");
const store = require("./store");

const TOP_K = 5;

async function retrieve(question) {
  const qEmbedding = await embed(question);
  const scored = store.allChunks().map((chunk) => ({
    chunk,
    score: cosineSimilarity(qEmbedding, chunk.embedding),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, TOP_K).filter((s) => s.score > 0);
}

function buildContext(scoredChunks) {
  const docs = store.getDocuments();
  return scoredChunks
    .map(({ chunk, score }, i) => {
      const doc = docs.find((d) => d.id === chunk.docId);
      return `[Source ${i + 1}: ${doc ? doc.filename : chunk.docId}]\n${chunk.text}`;
    })
    .join("\n\n");
}

const SYSTEM_PROMPT = `You are the Expert Knowledge Copilot for an industrial operations team.
Answer the question ONLY using the provided source excerpts. Cite sources inline as [Source N].
If the excerpts don't contain the answer, say so plainly instead of guessing. Be concise and
operational — this answer may be read by a field technician on a mobile device.`;

async function answerQuestion(question) {
  const scoredChunks = await retrieve(question);

  if (scoredChunks.length === 0) {
    return {
      answer: "I couldn't find any ingested documents relevant to this question. Try uploading the relevant procedure, drawing, or report first.",
      citations: [],
      confidence: 0,
      demoMode: DEMO_MODE,
    };
  }

  const context = buildContext(scoredChunks);
  const docs = store.getDocuments();
  const citations = scoredChunks.map(({ chunk, score }, i) => {
    const doc = docs.find((d) => d.id === chunk.docId);
    return {
      index: i + 1,
      docId: chunk.docId,
      filename: doc ? doc.filename : "unknown",
      excerpt: chunk.text.slice(0, 220) + (chunk.text.length > 220 ? "…" : ""),
      similarity: Math.round(score * 100) / 100,
    };
  });

  const avgScore = scoredChunks.reduce((s, c) => s + c.score, 0) / scoredChunks.length;
  const confidence = Math.round(Math.min(avgScore, 1) * 100);

  let answer = await chatText(SYSTEM_PROMPT, `Question: ${question}\n\nSource excerpts:\n${context}`);

  if (!answer) {
    // DEMO_MODE fallback: simple extractive answer from the top chunk
    const top = citations[0];
    answer = `Based on the most relevant excerpt (${top.filename}, similarity ${top.similarity}):\n\n"${top.excerpt}"\n\n[Source 1] (Running in DEMO_MODE without an OpenAI key — set OPENAI_API_KEY in .env for a fully generative, grounded answer.)`;
  }

  return { answer, citations, confidence, demoMode: DEMO_MODE };
}

module.exports = { answerQuestion, retrieve };
