// server/lib/store.js
// Lightweight in-memory store for the prototype: documents, chunks (with embeddings),
// and the knowledge graph (nodes + edges). Swappable later for a real vector DB
// (e.g. pgvector, Pinecone, Weaviate) and a graph DB (e.g. Neo4j) without changing
// the API surface used by the rest of the app.

const { nanoid } = require("nanoid");

const state = {
  documents: [],   // { id, filename, docType, uploadedAt, text }
  chunks: [],      // { id, docId, text, embedding, page }
  graph: {
    nodes: new Map(), // id -> { id, label, type }
    edges: [],         // { id, source, target, relation, docId }
  },
};

function chunkText(text, chunkSize = 800, overlap = 120) {
  const clean = text.replace(/\s+/g, " ").trim();
  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(start + chunkSize, clean.length);
    chunks.push(clean.slice(start, end));
    if (end === clean.length) break;
    start = end - overlap;
  }
  return chunks;
}

function addDocument({ filename, docType, text }) {
  const doc = {
    id: nanoid(8),
    filename,
    docType,
    uploadedAt: new Date().toISOString(),
    text,
  };
  state.documents.push(doc);
  return doc;
}

function addChunk({ docId, text, embedding }) {
  const chunk = { id: nanoid(8), docId, text, embedding };
  state.chunks.push(chunk);
  return chunk;
}

function upsertNode(label, type) {
  const id = `${type}:${label}`.toLowerCase();
  if (!state.graph.nodes.has(id)) {
    state.graph.nodes.set(id, { id, label, type, degree: 0 });
  }
  return id;
}

function addEdge(sourceLabel, sourceType, targetLabel, targetType, relation, docId) {
  const source = upsertNode(sourceLabel, sourceType);
  const target = upsertNode(targetLabel, targetType);
  state.graph.edges.push({ id: nanoid(8), source, target, relation, docId });
  state.graph.nodes.get(source).degree += 1;
  state.graph.nodes.get(target).degree += 1;
}

function getGraph() {
  return {
    nodes: Array.from(state.graph.nodes.values()),
    edges: state.graph.edges,
  };
}

function getDocuments() {
  return state.documents.map(({ id, filename, docType, uploadedAt }) => ({
    id,
    filename,
    docType,
    uploadedAt,
  }));
}

function getChunksForDoc(docId) {
  return state.chunks.filter((c) => c.docId === docId);
}

function allChunks() {
  return state.chunks;
}

function reset() {
  state.documents = [];
  state.chunks = [];
  state.graph.nodes = new Map();
  state.graph.edges = [];
}

module.exports = {
  chunkText,
  addDocument,
  addChunk,
  upsertNode,
  addEdge,
  getGraph,
  getDocuments,
  getChunksForDoc,
  allChunks,
  reset,
};
