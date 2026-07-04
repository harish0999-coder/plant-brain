const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const {
  FaProjectDiagram, FaRobot, FaShieldAlt, FaIndustry, FaSearch,
  FaExclamationTriangle, FaUserClock, FaFileAlt,
  FaDatabase, FaBolt, FaLayerGroup,
  FaServer, FaMobileAlt, FaGithub,
} = require("react-icons/fa");

const BG = "12161A";
const CARD = "1C2228";
const CARD2 = "20272E";
const TEXT = "E8E6E1";
const MUTED = "8B95A1";
const AMBER = "FF8A3D";
const AMBER_DIM = "6B4423";
const TEAL = "2DD4BF";
const RED = "F2545B";

const TITLE_FONT = "Arial";
const BODY_FONT = "Calibri";

async function iconPng(IconComponent, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(IconComponent, { color, size: String(size) }));
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pres.author = "Nalajala Harish";
  pres.title = "Plant Brain — AI for Industrial Knowledge Intelligence";

  const ic = {
    graph: await iconPng(FaProjectDiagram, "#FF8A3D"),
    robot: await iconPng(FaRobot, "#FF8A3D"),
    shield: await iconPng(FaShieldAlt, "#FF8A3D"),
    search: await iconPng(FaSearch, "#2DD4BF"),
    warn: await iconPng(FaExclamationTriangle, "#F2545B"),
    clock: await iconPng(FaUserClock, "#FF8A3D"),
    file: await iconPng(FaFileAlt, "#8B95A1"),
    db: await iconPng(FaDatabase, "#2DD4BF"),
    bolt: await iconPng(FaBolt, "#FF8A3D"),
    layers: await iconPng(FaLayerGroup, "#2DD4BF"),
    server: await iconPng(FaServer, "#8B95A1"),
    mobile: await iconPng(FaMobileAlt, "#2DD4BF"),
    github: await iconPng(FaGithub, "#E8E6E1"),
    industryDark: await iconPng(FaIndustry, "#12161A"),
  };

  function newSlide() {
    const s = pres.addSlide();
    s.background = { color: BG };
    return s;
  }
  function kicker(s, text) {
    s.addText(text.toUpperCase(), { x: 0.6, y: 0.42, w: 10, h: 0.3, fontFace: BODY_FONT, fontSize: 11, color: MUTED, charSpacing: 2, margin: 0 });
  }
  function title(s, text, opts = {}) {
    s.addText(text, { x: 0.6, y: 0.68, w: opts.w || 11.8, h: opts.h || 0.8, fontFace: TITLE_FONT, fontSize: opts.size || 30, bold: true, color: TEXT, margin: 0 });
  }
  function cardShadow() {
    return { type: "outer", color: "000000", blur: 10, offset: 3, angle: 90, opacity: 0.25 };
  }

  // ============ SLIDE 1 — TITLE ============
  {
    const s = newSlide();
    s.addShape("roundRect", { x: 0.7, y: 1.5, w: 1.0, h: 1.0, rectRadius: 0.18, fill: { color: AMBER }, line: { type: "none" } });
    s.addImage({ data: ic.industryDark, x: 0.95, y: 1.75, w: 0.5, h: 0.5 });

    s.addText("PLANT BRAIN", { x: 0.6, y: 2.7, w: 10.5, h: 1.0, fontFace: TITLE_FONT, fontSize: 50, bold: true, color: TEXT, margin: 0 });
    s.addText("Unified Asset & Operations Knowledge Intelligence", { x: 0.62, y: 3.6, w: 10.5, h: 0.55, fontFace: BODY_FONT, fontSize: 18, color: AMBER, margin: 0 });
    s.addText("ET AI Hackathon 2026  ·  Problem Statement #8 — AI for Industrial Knowledge Intelligence: Unified Asset & Operations Brain", {
      x: 0.62, y: 4.2, w: 11.5, h: 0.5, fontFace: BODY_FONT, fontSize: 13, color: MUTED, margin: 0,
    });
    s.addText("Built by Nalajala Harish", { x: 0.62, y: 6.6, w: 6, h: 0.4, fontFace: BODY_FONT, fontSize: 13, color: MUTED, margin: 0 });
  }

  // ============ SLIDE 2 — THE PROBLEM ============
  {
    const s = newSlide();
    kicker(s, "The Problem");
    title(s, "Industrial knowledge is everywhere — and nowhere you can query it");

    const stats = [
      { num: "35%", label: "of working hours in asset-intensive industries spent searching for information or recreating documents that already exist", icon: ic.search },
      { num: "7–12", label: "disconnected document systems in the average large Indian plant — drawings, work orders, SOPs, inspections, regulatory filings", icon: ic.layers },
      { num: "18–22%", label: "of unplanned downtime in Indian heavy industry linked to fragmented equipment history and failure context", icon: ic.bolt },
      { num: "25%", label: "of India's experienced industrial engineers retiring within a decade — taking undocumented operational knowledge with them", icon: ic.clock },
    ];

    const colW = 2.78, gap = 0.22, startX = 0.6, y = 1.95, h = 4.6;
    stats.forEach((st, i) => {
      const x = startX + i * (colW + gap);
      s.addShape("roundRect", { x, y, w: colW, h, rectRadius: 0.12, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });
      s.addImage({ data: st.icon, x: x + 0.24, y: y + 0.28, w: 0.42, h: 0.42 });
      s.addText(st.num, { x: x + 0.24, y: y + 0.85, w: colW - 0.5, h: 0.7, fontFace: TITLE_FONT, fontSize: 32, bold: true, color: AMBER, margin: 0 });
      s.addText(st.label, { x: x + 0.24, y: y + 1.6, w: colW - 0.48, h: h - 1.85, fontFace: BODY_FONT, fontSize: 11.5, color: MUTED, margin: 0, valign: "top" });
    });

    s.addText("Source: McKinsey global survey (asset-intensive industries); NASSCOM–EY manufacturing & energy study; BIS Research, India heavy industry", {
      x: 0.6, y: 6.85, w: 11.8, h: 0.3, fontFace: BODY_FONT, fontSize: 9.5, color: "5A6472", margin: 0,
    });
  }

  // ============ SLIDE 3 — THE GAP ============
  {
    const s = newSlide();
    kicker(s, "Why this keeps happening");
    title(s, "This isn't a file-management problem", { w: 9 });

    s.addText([
      { text: "It's a ", options: {} },
      { text: "safety, quality, and operational efficiency", options: { color: AMBER, bold: true } },
      { text: " problem — and it compounds every year a plant operates without a unified intelligence layer over its own documents.", options: {} },
    ], { x: 0.6, y: 1.7, w: 7.2, h: 1.5, fontFace: BODY_FONT, fontSize: 16, color: TEXT, margin: 0, valign: "top" });

    const rows = [
      { icon: ic.file, t: "Drawings, work orders, SOPs, inspections, and regulatory filings sit in separate systems with no shared entity model" },
      { icon: ic.warn, t: "Maintenance teams make decisions without complete equipment history or failure-pattern context" },
      { icon: ic.clock, t: "Retiring engineers take undocumented operational knowledge with them — once gone, it cannot be recovered" },
    ];
    let ry = 3.35;
    rows.forEach((r) => {
      s.addShape("roundRect", { x: 0.6, y: ry, w: 0.5, h: 0.5, rectRadius: 0.25, fill: { color: CARD2 }, line: { type: "none" } });
      s.addImage({ data: r.icon, x: 0.72, y: ry + 0.12, w: 0.26, h: 0.26 });
      s.addText(r.t, { x: 1.3, y: ry - 0.08, w: 6.6, h: 0.75, fontFace: BODY_FONT, fontSize: 12.5, color: MUTED, margin: 0, valign: "middle" });
      ry += 0.95;
    });

    s.addShape("roundRect", { x: 8.4, y: 1.7, w: 4.3, h: 4.9, rectRadius: 0.14, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });
    s.addText("\u201C", { x: 8.65, y: 1.85, w: 1, h: 0.9, fontFace: "Times New Roman", fontSize: 54, color: AMBER, margin: 0 });
    s.addText("The data exists. The intelligence layer to act on it does not.", {
      x: 8.75, y: 2.6, w: 3.7, h: 1.6, fontFace: BODY_FONT, italic: true, fontSize: 16.5, color: TEXT, margin: 0, valign: "top",
    });
    s.addText("— the throughline across this hackathon's problem statements, including #8 (Industrial Knowledge Intelligence)", {
      x: 8.75, y: 4.35, w: 3.7, h: 1.1, fontFace: BODY_FONT, fontSize: 10.5, color: MUTED, margin: 0, valign: "top",
    });
  }

  // ============ SLIDE 4 — SOLUTION (3 pillars) ============
  {
    const s = newSlide();
    kicker(s, "Our Solution");
    title(s, "Plant Brain: one living intelligence layer over every document");

    const pillars = [
      { icon: ic.graph, h: "Knowledge Graph Agent",
        t: "Ingests PDFs, drawings, and text; extracts equipment tags, regulations, personnel, and dates; builds a continuously-updated graph linking them across documents." },
      { icon: ic.robot, h: "Expert Knowledge Copilot",
        t: "RAG-powered conversational layer answering operational, maintenance, and compliance questions with inline source citations and a confidence score — mobile-ready for field technicians." },
      { icon: ic.shield, h: "Compliance Gap Agent",
        t: "Cross-references regulatory references (OISD, DGMS, Factory Act) against ingested procedures and inspection reports — flagging concrete gaps before an audit finds them." },
    ];

    const colW = 3.78, gap = 0.3, startX = 0.6, y = 1.95, h = 4.6;
    pillars.forEach((p, i) => {
      const x = startX + i * (colW + gap);
      s.addShape("roundRect", { x, y, w: colW, h, rectRadius: 0.14, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });
      s.addShape("roundRect", { x: x + 0.3, y: y + 0.32, w: 0.62, h: 0.62, rectRadius: 0.13, fill: { color: AMBER_DIM }, line: { type: "none" } });
      s.addImage({ data: p.icon, x: x + 0.46, y: y + 0.48, w: 0.3, h: 0.3 });
      s.addText(p.h, { x: x + 0.3, y: y + 1.15, w: colW - 0.6, h: 0.6, fontFace: TITLE_FONT, fontSize: 16.5, bold: true, color: TEXT, margin: 0 });
      s.addText(p.t, { x: x + 0.3, y: y + 1.8, w: colW - 0.6, h: h - 2.05, fontFace: BODY_FONT, fontSize: 12, color: MUTED, margin: 0, valign: "top" });
    });
  }

  // ============ SLIDE 5 — ARCHITECTURE ============
  {
    const s = newSlide();
    kicker(s, "How it works");
    title(s, "Architecture: from raw documents to grounded answers");
    s.addImage({ path: "../architecture-diagram.png", x: 0.65, y: 1.65, w: 12.0, h: 7.89, sizing: { type: "contain", w: 12.0, h: 5.35 } });
    s.addText("Single Node/Express service serving both the API and frontend — runnable end-to-end in under a minute for judging.", {
      x: 0.6, y: 7.1, w: 11.8, h: 0.35, fontFace: BODY_FONT, fontSize: 11, color: MUTED, margin: 0,
    });
  }

  // ============ SLIDE 6 — DEMO 1: Ingest + Knowledge Graph ============
  {
    const s = newSlide();
    kicker(s, "Demo — 01");
    title(s, "Ingest once, get a live knowledge graph");

    const steps = [
      "Upload a drawing, SOP, maintenance log, inspection report, or regulatory excerpt (PDF or text)",
      "Document is chunked, embedded, and classified by type automatically",
      "LLM extraction agent pulls equipment tags, regulations, personnel, and dates",
      "Entities and relations are upserted into a continuously-growing knowledge graph",
    ];
    let sy = 1.85;
    steps.forEach((t, i) => {
      s.addShape("roundRect", { x: 0.6, y: sy, w: 0.42, h: 0.42, rectRadius: 0.21, fill: { color: AMBER_DIM }, line: { type: "none" } });
      s.addText(String(i + 1), { x: 0.6, y: sy, w: 0.42, h: 0.42, fontFace: TITLE_FONT, fontSize: 14, bold: true, color: AMBER, align: "center", valign: "middle", margin: 0 });
      s.addText(t, { x: 1.18, y: sy - 0.05, w: 4.9, h: 0.85, fontFace: BODY_FONT, fontSize: 12, color: MUTED, margin: 0, valign: "middle" });
      sy += 1.0;
    });

    const gx = 6.0, gy = 1.7, gw = 6.7, gh = 5.0;
    s.addShape("roundRect", { x: gx, y: gy, w: gw, h: gh, rectRadius: 0.14, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });
    s.addText("KNOWLEDGE GRAPH — COB-3 corpus", { x: gx + 0.3, y: gy + 0.25, w: gw - 0.6, h: 0.4, fontFace: BODY_FONT, fontSize: 11, color: MUTED, charSpacing: 1, margin: 0 });

    const nodes = [
      { x: gx + 1.0, y: gy + 1.3, label: "COB-3", color: TEAL },
      { x: gx + 3.4, y: gy + 0.95, label: "OISD-118", color: AMBER },
      { x: gx + 5.4, y: gy + 1.5, label: "PV-301", color: TEAL },
      { x: gx + 1.6, y: gy + 2.9, label: "GD-14", color: TEAL },
      { x: gx + 4.0, y: gy + 3.3, label: "WO-5587", color: "F2C94C" },
      { x: gx + 5.6, y: gy + 3.9, label: "HW-2291", color: AMBER },
      { x: gx + 2.6, y: gy + 4.2, label: "R. Naidu", color: "C77DFF" },
    ];
    const edges = [[0, 1], [0, 2], [0, 3], [3, 4], [4, 5], [3, 6]];
    edges.forEach(([a, b]) => {
      s.addShape("line", { x: nodes[a].x, y: nodes[a].y, w: nodes[b].x - nodes[a].x, h: nodes[b].y - nodes[a].y, line: { color: "2A3138", width: 1.2 } });
    });
    nodes.forEach((n) => {
      s.addShape("ellipse", { x: n.x - 0.09, y: n.y - 0.09, w: 0.18, h: 0.18, fill: { color: n.color }, line: { type: "none" } });
      s.addText(n.label, { x: n.x - 0.6, y: n.y - 0.42, w: 1.2, h: 0.25, fontFace: BODY_FONT, fontSize: 9.5, color: TEXT, align: "center", margin: 0 });
    });
    s.addText("Equipment   ·   Regulation   ·   Work Order   ·   Personnel", {
      x: gx + 0.3, y: gy + gh - 0.45, w: gw - 0.6, h: 0.3, fontFace: BODY_FONT, fontSize: 9.5, color: MUTED, margin: 0,
    });
  }

  // ============ SLIDE 7 — DEMO 2: Expert Knowledge Copilot ============
  {
    const s = newSlide();
    kicker(s, "Demo — 02");
    title(s, "Ask a question, get a grounded answer with citations");

    const cx = 0.6, cy = 1.75, cw = 12.1, ch = 5.0;
    s.addShape("roundRect", { x: cx, y: cy, w: cw, h: ch, rectRadius: 0.14, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });

    s.addShape("roundRect", { x: cx + cw - 7.2, y: cy + 0.4, w: 6.8, h: 0.62, rectRadius: 0.1, fill: { color: CARD2 }, line: { type: "none" } });
    s.addText("Does our current COB-3 access procedure meet OISD-118 confined space requirements?", {
      x: cx + cw - 7.0, y: cy + 0.4, w: 6.4, h: 0.62, fontFace: BODY_FONT, fontSize: 11.5, color: TEXT, valign: "middle", margin: 0,
    });

    const by = cy + 1.3, bh = 2.85;
    s.addShape("roundRect", { x: cx + 0.4, y: by, w: cw - 0.8, h: bh, rectRadius: 0.1, fill: { color: "241B12" }, line: { type: "none" } });
    s.addText([
      { text: "No. ", options: { bold: true, color: AMBER } },
      { text: "SP-CO-07 (Rev.4) does not currently require a Confined Space Entry Permit, a logged gas-monitoring interval, or a standby attendant for COB-3 sub-structure access ", options: {} },
      { text: "[Source 2]", options: { color: TEAL, bold: true } },
      { text: ". OISD-118 §4.2 requires all three for confined space entry ", options: {} },
      { text: "[Source 1]", options: { color: TEAL, bold: true } },
      { text: ". The inspection report also notes no documented escalation linking gas-detector alarms to an operational response ", options: {} },
      { text: "[Source 4]", options: { color: TEAL, bold: true } },
      { text: ".", options: {} },
    ], { x: cx + 0.65, y: by + 0.2, w: cw - 1.3, h: 1.5, fontFace: BODY_FONT, fontSize: 12.5, color: TEXT, margin: 0, valign: "top", lineSpacingMultiple: 1.15 });

    s.addText("Confidence: 87%", { x: cx + 0.65, y: by + 1.85, w: 3, h: 0.3, fontFace: BODY_FONT, fontSize: 10.5, color: MUTED, margin: 0 });

    const cits = [
      "[Source 1] reg-oisd-118.txt — similarity 0.91",
      "[Source 2] safety-procedure-coke-oven.txt — similarity 0.88",
      "[Source 4] inspection-report-gas-detectors.txt — similarity 0.79",
    ];
    let cy2 = by + 2.2;
    cits.forEach((c) => {
      s.addText(c, { x: cx + 0.65, y: cy2, w: cw - 1.3, h: 0.25, fontFace: BODY_FONT, fontSize: 10, color: TEAL, margin: 0 });
      cy2 += 0.27;
    });

    s.addText("Live RAG pipeline: top-k vector retrieval → grounded LLM generation → inline citations, viewable in the Copilot tab of the working prototype.", {
      x: 0.6, y: 6.95, w: 11.8, h: 0.4, fontFace: BODY_FONT, fontSize: 11, color: MUTED, margin: 0,
    });
  }

  // ============ SLIDE 8 — DEMO 3: Compliance Gap Agent ============
  {
    const s = newSlide();
    kicker(s, "Demo — 03");
    title(s, "Catch compliance gaps before the audit does");

    const gaps = [
      { sev: "HIGH", color: RED, t: "Confined Space Entry Permit not mandated", d: "SP-CO-07 (Rev.4) does not require a permit, gas-monitoring log, or standby attendant for COB-3 access — OISD-118 §4.2 requires all three.", src: "Sources: reg-oisd-118.txt, safety-procedure-coke-oven.txt" },
      { sev: "HIGH", color: RED, t: "No sensor-to-decision escalation procedure", d: "Gas detector alarms (e.g. GD-14 at 41 ppm CO) are logged but not linked to a documented operational action — a reportable near-miss per OISD-118 §6.1.", src: "Sources: maintenance-log-v101.txt, inspection-report-gas-detectors.txt" },
      { sev: "MEDIUM", color: AMBER, t: "Faulty gas detector with no interim protocol", d: "GD-15 has been non-functional for a full quarter with an open work order and no documented manual gas-testing fallback for its coverage zone.", src: "Source: inspection-report-gas-detectors.txt" },
    ];

    let gy = 1.85;
    gaps.forEach((g) => {
      const gh2 = 1.55;
      s.addShape("roundRect", { x: 0.6, y: gy, w: 12.1, h: gh2, rectRadius: 0.12, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });
      s.addShape("roundRect", { x: 0.85, y: gy + 0.25, w: 1.05, h: 0.36, rectRadius: 0.18, fill: { color: g.color }, line: { type: "none" } });
      s.addText(g.sev, { x: 0.85, y: gy + 0.25, w: 1.05, h: 0.36, fontFace: BODY_FONT, fontSize: 9.5, bold: true, color: BG, align: "center", valign: "middle", margin: 0 });
      s.addText(g.t, { x: 2.1, y: gy + 0.18, w: 9.9, h: 0.4, fontFace: TITLE_FONT, fontSize: 14, bold: true, color: TEXT, margin: 0 });
      s.addText(g.d, { x: 2.1, y: gy + 0.58, w: 9.9, h: 0.6, fontFace: BODY_FONT, fontSize: 11, color: MUTED, margin: 0, valign: "top" });
      s.addText(g.src, { x: 2.1, y: gy + 1.18, w: 9.9, h: 0.3, fontFace: BODY_FONT, fontSize: 9.5, color: TEAL, margin: 0 });
      gy += gh2 + 0.2;
    });
  }

  // ============ SLIDE 9 — TECH STACK + EVALUATION MAPPING ============
  {
    const s = newSlide();
    kicker(s, "Under the hood");
    title(s, "Tech stack, mapped directly to the evaluation focus");

    const stackItems = [
      { icon: ic.server, t: "Node.js + Express", d: "Single service, API + frontend" },
      { icon: ic.robot, t: "OpenAI gpt-4o-mini", d: "Extraction, copilot, compliance" },
      { icon: ic.db, t: "text-embedding-3-small", d: "Semantic retrieval (RAG)" },
      { icon: ic.mobile, t: "Vanilla HTML/CSS/JS", d: "No build step, mobile-friendly" },
    ];
    let sx = 0.6;
    stackItems.forEach((it) => {
      s.addShape("roundRect", { x: sx, y: 1.85, w: 2.85, h: 1.25, rectRadius: 0.1, fill: { color: CARD }, line: { type: "none" } });
      s.addImage({ data: it.icon, x: sx + 0.2, y: 2.05, w: 0.32, h: 0.32 });
      s.addText(it.t, { x: sx + 0.62, y: 1.97, w: 2.1, h: 0.35, fontFace: TITLE_FONT, fontSize: 11.5, bold: true, color: TEXT, margin: 0 });
      s.addText(it.d, { x: sx + 0.2, y: 2.5, w: 2.5, h: 0.5, fontFace: BODY_FONT, fontSize: 9.5, color: MUTED, margin: 0 });
      sx += 3.0;
    });

    const rows = [
      ["Entity extraction accuracy across document types", "LLM-based extraction with regex fallback; live in Knowledge Graph tab"],
      ["Query answer quality on domain-expert questions", "RAG: top-k retrieval + grounded generation + inline citations"],
      ["Knowledge graph linkage completeness", "Documents, equipment, regulations, personnel, dates as typed edges"],
      ["Time-to-answer vs. traditional search", "Sub-second retrieval once corpus is embedded"],
      ["Compliance gap detection accuracy", "Regulation-vs-procedure cross-reference with severity + sources"],
    ];
    const tableRows = [
      [{ text: "Evaluation Focus", options: { bold: true, color: TEXT, fill: { color: CARD2 } } }, { text: "What's implemented", options: { bold: true, color: TEXT, fill: { color: CARD2 } } }],
      ...rows.map(([a, b]) => [{ text: a, options: { color: MUTED } }, { text: b, options: { color: TEXT } }]),
    ];
    s.addTable(tableRows, {
      x: 0.6, y: 3.35, w: 12.1, colW: [4.6, 7.5],
      fontFace: BODY_FONT, fontSize: 10.5, color: TEXT,
      border: { type: "solid", color: "2A3138", pt: 0.75 },
      fill: { color: CARD }, autoPage: false, valign: "middle",
      rowH: 0.55,
    });
  }

  // ============ SLIDE 10 — ROADMAP + CLOSING ============
  {
    const s = newSlide();
    kicker(s, "What's next");
    title(s, "From hackathon prototype to plant-wide deployment");

    const roadmap = [
      { icon: ic.db, t: "Production-grade storage", d: "Swap in-memory store for pgvector/Pinecone + Neo4j — interface-compatible, no API changes" },
      { icon: ic.search, t: "OCR for scanned documents", d: "P&IDs and handwritten inspection forms, not just digital-native text" },
      { icon: ic.shield, t: "Auditable compliance evidence", d: "Role-based access control and a full audit trail for regulatory submissions" },
      { icon: ic.mobile, t: "Field-first mobile layout", d: "API is already designed for this; UI pass for low-connectivity plant floors" },
    ];
    const colW = 2.85, gap = 0.2, startX = 0.6, y = 1.9, h = 2.2;
    roadmap.forEach((r, i) => {
      const x = startX + i * (colW + gap);
      s.addShape("roundRect", { x, y, w: colW, h, rectRadius: 0.12, fill: { color: CARD }, line: { type: "none" }, shadow: cardShadow() });
      s.addImage({ data: r.icon, x: x + 0.22, y: y + 0.22, w: 0.34, h: 0.34 });
      s.addText(r.t, { x: x + 0.22, y: y + 0.68, w: colW - 0.44, h: 0.55, fontFace: TITLE_FONT, fontSize: 12.5, bold: true, color: TEXT, margin: 0, valign: "top" });
      s.addText(r.d, { x: x + 0.22, y: y + 1.25, w: colW - 0.44, h: h - 1.4, fontFace: BODY_FONT, fontSize: 10, color: MUTED, margin: 0, valign: "top" });
    });

    s.addShape("roundRect", { x: 0.6, y: 4.5, w: 12.1, h: 2.1, rectRadius: 0.14, fill: { color: AMBER_DIM }, line: { type: "none" } });
    s.addText("This problem doesn't need another dashboard. It needs a brain that reads everything once and never forgets it.", {
      x: 1.0, y: 4.75, w: 11.3, h: 0.9, fontFace: BODY_FONT, italic: true, fontSize: 19, bold: true, color: TEXT, margin: 0, valign: "middle",
    });
    s.addImage({ data: ic.github, x: 1.0, y: 5.75, w: 0.3, h: 0.3 });
    s.addText("github.com/harish0999-coder  ·  Built for ET AI Hackathon 2026", {
      x: 1.4, y: 5.72, w: 9, h: 0.36, fontFace: BODY_FONT, fontSize: 12, color: TEXT, margin: 0, valign: "middle",
    });
  }

  await pres.writeFile({ fileName: "/home/claude/industrial-knowledge-brain/deck/PlantBrain_ETAIHackathon2026.pptx" });
  console.log("Deck written.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
