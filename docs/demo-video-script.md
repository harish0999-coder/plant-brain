# Demo Video Script — Plant Brain (3:30–4:00 target)

Record your screen with the app running at `http://localhost:4000` (use a real
`OPENAI_API_KEY` for this recording — DEMO_MODE is a backup only, not for the submission video).
Run `npm run seed` before you start recording so the sample corpus is already loaded, or
record the seeding step live if you want to show ingestion happening.

---

**[0:00–0:25] Hook + problem (talk over the title screen or the Ingest tab)**

> "An average large Indian industrial plant runs across 7 to 12 disconnected document
> systems — drawings in one place, maintenance logs in another, safety procedures in a
> third. McKinsey found professionals in these industries lose 35% of their working hours
> just searching for information that already exists somewhere. We built Plant Brain to fix
> that: one intelligence layer that reads every document once and never forgets it."

**[0:25–1:00] Ingestion (Ingest tab)**

- Click "Load sample industrial corpus" (or show one document being uploaded live).
- Narrate: "This is a real scenario — a coke oven battery access procedure, its maintenance
  log, a quarterly gas-detector inspection report, and the OISD-118 regulatory excerpt it's
  supposed to comply with. Each document gets chunked, embedded, classified by type, and run
  through an entity-extraction agent automatically."
- Point at the document list showing the 4 docs with their auto-detected types.

**[1:00–1:45] Knowledge Graph (Knowledge Graph tab)**

- Switch tabs. Let the graph render.
- Narrate: "Behind the scenes, an LLM agent pulled out equipment tags like PV-301 and GD-14,
  the regulation OISD-118, work orders, and personnel — and linked them across all four
  documents into one graph. This is the 'knowledge cliff' problem solved structurally: once
  an engineer's knowledge is in a document, it's in the graph, permanently."

**[1:45–2:45] Expert Knowledge Copilot (Copilot tab) — the centerpiece**

- Type: *"Does our current COB-3 access procedure meet OISD-118 confined space requirements?"*
- Let the answer stream in. Point at the citations and confidence score.
- Narrate: "This is retrieval-augmented generation — the copilot doesn't guess, it retrieves
  the most relevant passages from the actual ingested documents, answers grounded in them,
  and cites exactly which source backs each claim, with a confidence score. A field
  technician could ask this on a phone in under 2 seconds."
- Optionally ask a second, different question live to show it's not a canned demo.

**[2:45–3:30] Compliance Gap Agent (Compliance tab)**

- Click "Run compliance scan."
- Narrate: "This is the part that matters most for safety: the compliance agent
  cross-references the regulatory excerpt against the procedure and inspection documents and
  finds three real gaps — no Confined Space Entry Permit requirement, no documented
  escalation from a gas-sensor alarm to an operational action, and a faulty detector with no
  interim protocol. These are exactly the kind of 'data present, but unacted upon' patterns
  that the hackathon brief calls out — caught automatically, before an audit or an incident
  finds them."

**[3:30–4:00] Close**

> "Plant Brain is a working prototype today, built to swap into production storage — pgvector
> and Neo4j — without changing its API. The bigger point: this isn't another dashboard. It's
> a brain that reads everything a plant already has, and never forgets it. Thank you."

---

## Recording tips

- Keep each tab transition slow enough to read (2-3 seconds of dead air is fine, it gets cut).
- Use a live OpenAI key for this recording — generic/extractive DEMO_MODE answers are a
  fallback, not what you want judges to see.
- If you trip over a line, just keep going — short pauses edit out cleanly, restarting the
  whole take rarely saves time.
