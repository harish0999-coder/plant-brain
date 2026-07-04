# Plant Brain — AI for Industrial Knowledge Intelligence

**ET AI Hackathon 2026 — Problem Statement #8: AI for Industrial Knowledge Intelligence: Unified Asset & Operations Brain**

Plant Brain unifies fragmented industrial documents — engineering drawings, maintenance
records, safety procedures, inspection reports, and regulatory references — into one
queryable, continuously-updated intelligence layer. It implements three of the building
blocks named in the problem statement end-to-end:

1. **Universal Document Ingestion & Knowledge Graph Agent** — ingests PDFs/text, chunks
   and embeds them, and extracts entities (equipment tags, regulations, personnel, dates)
   and relations into a live knowledge graph.
2. **Expert Knowledge Copilot** — a RAG-powered conversational layer that answers
   operational/maintenance/compliance questions with source citations and a confidence
   score, designed to work as well on a phone as a desktop.
3. **Quality & Regulatory Compliance Intelligence (scoped)** — cross-references ingested
   regulatory excerpts against ingested procedures/inspection reports and flags concrete
   compliance gaps before an audit finds them.

## Why this problem statement

It maps directly onto the founder's existing stack and shipped work: RAG-style document
Q&A with citations, LLM-driven entity/relation extraction, and a Node/Express + React-style
full-stack delivery pattern used across prior hackathon and assignment submissions — applied
here to India's industrial knowledge-fragmentation problem (per the brief: 7–12 disconnected
document systems per large plant, 18–22% of unplanned downtime linked to fragmentation, and
a looming retirement-driven "knowledge cliff").

## Architecture

See `architecture-diagram.svg` / `architecture-diagram.png` for the full picture. In short:

```
Documents (PDF/text) → Ingestion API → Chunking → Embeddings (vector store)
                                      → Entity/Relation Extraction (LLM) → Knowledge Graph

User question → Embed → Vector similarity search (top-k) → Grounded LLM answer
              → Citations + confidence score

Regulatory docs + Procedure/Inspection docs → Compliance Gap Agent → Flagged gaps
```

The system runs as a single Node/Express service serving both the API and a lightweight
static frontend (no separate build step — easy for judges to run in under a minute).

**Swap points for production**: the in-memory vector store (`server/lib/store.js`) is built
to be swapped for a real vector DB (pgvector/Pinecone/Weaviate) and the knowledge graph for
a graph DB (Neo4j) without changing the API surface used by the rest of the app.

## Tech stack

- **Backend**: Node.js, Express, OpenAI API (`gpt-4o-mini` for extraction/answers,
  `text-embedding-3-small` for retrieval), `pdf-parse` for PDF text extraction, `multer` for
  uploads.
- **Frontend**: vanilla HTML/CSS/JS (no build step), industrial-control-room visual theme,
  SVG-rendered knowledge graph.
- **DEMO_MODE**: if `OPENAI_API_KEY` is not set, the app automatically falls back to local
  heuristics (hashed bag-of-words embeddings, regex-based entity extraction, extractive
  answers) so the prototype always runs end-to-end — useful for a backup demo path, but the
  **LLM-backed path (with a real key) is what shows the actual AI capability** and is what
  should be used for judging/recording the demo video.

## Running it

```bash
npm install
cp .env.example .env        # then add your OPENAI_API_KEY
npm start                   # starts the API + frontend on http://localhost:4000
```

In a second terminal, load the sample industrial corpus (or just click "Load sample
industrial corpus" in the UI's Ingest tab):

```bash
npm run seed
```

Then open `http://localhost:4000` and:

1. **Ingest tab** — see the 4 sample documents (or upload your own PDF/text).
2. **Copilot tab** — ask: *"Does our current COB-3 access procedure meet OISD-118 confined
   space requirements?"* — the copilot retrieves the relevant excerpts and answers with
   citations and a confidence score.
3. **Knowledge Graph tab** — see equipment tags, regulations, dates, and personnel extracted
   across the corpus, linked by document and relation.
4. **Compliance Gaps tab** — click "Run compliance scan" to see the regulation-vs-procedure
   gap analysis (e.g. SP-CO-07 not yet requiring a Confined Space Entry Permit per OISD-118
   §4.2; GD-15 faulty with no interim manual gas-testing protocol documented).

## Sample corpus

`sample-docs/` contains four synthetic but realistic documents built around one coherent
scenario (a coke oven battery sub-structure access procedure, its maintenance log, a
quarterly gas-detector inspection report, and a regulatory excerpt) so judges can see a
real cross-document reasoning chain rather than disconnected demo snippets. Swap in your own
plant's documents the same way via the upload form.

## Mapping to evaluation focus

| Evaluation focus (from problem statement) | What's implemented |
|---|---|
| Entity extraction accuracy across document types | LLM-based extraction (`server/lib/extract.js`) with a regex heuristic fallback; entities/relations visible live in the Knowledge Graph tab |
| Query answer quality on domain-expert benchmark questions | RAG pipeline with top-k retrieval, grounded generation, and inline `[Source N]` citations (`server/lib/rag.js`) |
| Knowledge graph linkage completeness | Documents, equipment, regulations, personnel, and dates linked via typed edges; graph queryable via `/api/graph` |
| Time-to-answer vs. traditional search | Sub-second retrieval over the ingested corpus once embedded |
| Compliance gap detection accuracy | `server/lib/compliance.js` cross-references regulation vs. procedure excerpts and returns severity-rated gaps with source attribution |

## What's next (beyond the hackathon prototype)

- Real vector DB + graph DB backing (noted above) for corpus sizes beyond a demo.
- OCR pipeline for scanned P&IDs and handwritten inspection forms.
- Role-based access control and an audit trail for compliance evidence packages.
- Mobile-first layout pass for field technicians (the API is already designed for this).

## Repository structure

```
industrial-knowledge-brain/
├── server/
│   ├── index.js          # Express app, all API routes
│   ├── seed.js            # CLI helper to ingest sample-docs/
│   └── lib/
│       ├── llm.js          # OpenAI wrapper + DEMO_MODE fallback
│       ├── store.js        # In-memory documents/chunks/graph store
│       ├── extract.js      # Entity/relation extraction → knowledge graph
│       ├── rag.js          # Retrieval + grounded answer generation
│       └── compliance.js   # Regulation-vs-procedure gap analysis
├── public/                # Static frontend (HTML/CSS/JS, no build step)
├── sample-docs/           # Synthetic demo corpus (one coherent scenario)
├── architecture-diagram.svg
├── docs/
│   └── demo-video-script.md
├── .env.example
└── README.md
```

## Submission notes

- **GitHub**: push this repository, set `OPENAI_API_KEY` only in a local `.env` (never
  commit it — `.gitignore` already excludes it).
- **Demo video (3–4 min)**: see `docs/demo-video-script.md` for a ready-to-record script
  covering all four tabs and tying back to the judging criteria.
- **Architecture diagram**: `architecture-diagram.svg` (also exportable to PNG for the
  deck/submission form).
