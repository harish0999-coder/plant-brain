const API = "";

// ---------- Tabs ----------
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`panel-${tab.dataset.tab}`).classList.add("active");
    if (tab.dataset.tab === "graph") renderGraph();
  });
});

// ---------- Status ----------
async function checkStatus() {
  try {
    const res = await fetch(`${API}/api/health`);
    const data = await res.json();
    const pill = document.getElementById("statusPill");
    if (data.demoMode) {
      pill.textContent = "DEMO_MODE — heuristic fallback (no OpenAI key)";
      pill.classList.add("demo");
    } else {
      pill.textContent = `LIVE — ${data.chatModel}`;
      pill.classList.add("live");
    }
  } catch (e) {
    document.getElementById("statusPill").textContent = "offline";
  }
}
checkStatus();

// ---------- Ingest ----------
const fileInput = document.getElementById("fileInput");
const dropzone = document.getElementById("dropzone");
const dropzoneLabel = document.getElementById("dropzoneLabel");

dropzone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) dropzoneLabel.textContent = fileInput.files[0].name;
});

document.getElementById("ingestForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const resultBox = document.getElementById("ingestResult");
  resultBox.classList.remove("hidden", "error");
  resultBox.textContent = "Ingesting…";

  try {
    let res;
    if (fileInput.files[0]) {
      const fd = new FormData();
      fd.append("file", fileInput.files[0]);
      res = await fetch(`${API}/api/ingest`, { method: "POST", body: fd });
    } else {
      const text = document.getElementById("pasteText").value;
      const filename = document.getElementById("pasteFilename").value || "pasted-document.txt";
      if (!text.trim()) { resultBox.textContent = "Provide a file or pasted text."; resultBox.classList.add("error"); return; }
      res = await fetch(`${API}/api/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, filename }),
      });
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Ingestion failed");
    resultBox.textContent = `Ingested "${data.document.filename}" — ${data.document.chunkCount} chunks, classified as ${data.document.docType}.`;
    document.getElementById("pasteText").value = "";
    document.getElementById("pasteFilename").value = "";
    fileInput.value = "";
    dropzoneLabel.textContent = "Drop a file here, or click to browse";
    loadDocuments();
  } catch (err) {
    resultBox.textContent = err.message;
    resultBox.classList.add("error");
  }
});

document.getElementById("seedBtn").addEventListener("click", async () => {
  const seedDocs = [
    "reg-oisd-118.txt",
    "safety-procedure-coke-oven.txt",
    "maintenance-log-v101.txt",
    "inspection-report-gas-detectors.txt",
  ];
  const resultBox = document.getElementById("ingestResult");
  resultBox.classList.remove("hidden", "error");
  for (const name of seedDocs) {
    resultBox.textContent = `Loading sample corpus… (${name})`;
    try {
      const fileRes = await fetch(`/sample-docs/${name}`);
      const text = await fileRes.text();
      await fetch(`${API}/api/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, filename: name }),
      });
    } catch (err) {
      console.error(err);
    }
  }
  resultBox.textContent = "Sample industrial corpus loaded (regulation, safety procedure, maintenance log, inspection report).";
  loadDocuments();
});

async function loadDocuments() {
  const res = await fetch(`${API}/api/documents`);
  const data = await res.json();
  const list = document.getElementById("docList");
  if (!data.documents.length) {
    list.innerHTML = `<div class="empty-state">No documents ingested yet.</div>`;
    return;
  }
  list.innerHTML = data.documents
    .map(
      (d) => `<div class="doc-item"><span class="doc-name">${escapeHtml(d.filename)}</span><span class="doc-type">${d.docType.replace("_", " ")}</span></div>`
    )
    .join("");
}
loadDocuments();

// ---------- Copilot ----------
document.getElementById("queryForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("queryInput");
  const question = input.value.trim();
  if (!question) return;
  const log = document.getElementById("chatLog");
  if (log.querySelector(".empty-state")) log.innerHTML = "";

  log.innerHTML += `<div class="msg user">${escapeHtml(question)}</div>`;
  input.value = "";
  log.scrollTop = log.scrollHeight;

  const thinkingId = `thinking-${Date.now()}`;
  log.innerHTML += `<div class="msg bot" id="${thinkingId}">Thinking…</div>`;
  log.scrollTop = log.scrollHeight;

  try {
    const res = await fetch(`${API}/api/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await res.json();
    const el = document.getElementById(thinkingId);
    if (!res.ok) {
      el.textContent = data.error || "Something went wrong.";
      return;
    }
    const citationsHtml = (data.citations || [])
      .map((c) => `<div class="citation"><b>[Source ${c.index}]</b> ${escapeHtml(c.filename)} — similarity ${c.similarity}</div>`)
      .join("");
    el.innerHTML = `${escapeHtml(data.answer)}<div class="confidence">Confidence: ${data.confidence}%</div><div class="citations">${citationsHtml}</div>`;
  } catch (err) {
    document.getElementById(thinkingId).textContent = "Network error: " + err.message;
  }
  log.scrollTop = log.scrollHeight;
});

// ---------- Knowledge Graph ----------
const typeColors = {
  document: "#8B95A1",
  equipment: "#2DD4BF",
  regulation: "#FF8A3D",
  personnel: "#C77DFF",
  date: "#5A6472",
  location: "#4DA8DA",
  parameter: "#F2C94C",
};

async function renderGraph() {
  const res = await fetch(`${API}/api/graph`);
  const { nodes, edges } = await res.json();
  const svg = document.getElementById("graphSvg");
  svg.innerHTML = "";

  const legend = document.getElementById("graphLegend");
  legend.innerHTML = Object.entries(typeColors)
    .map(([type, color]) => `<span class="legend-item"><span class="legend-dot" style="background:${color}"></span>${type}</span>`)
    .join("");

  if (nodes.length === 0) {
    svg.innerHTML = `<text x="450" y="280" fill="#8B95A1" font-family="IBM Plex Mono" font-size="13" text-anchor="middle">No graph data yet — ingest a document first.</text>`;
    return;
  }

  const W = 900, H = 560;
  const cx = W / 2, cy = H / 2;
  const positions = {};
  const n = nodes.length;
  const radius = Math.min(W, H) / 2 - 60;

  nodes.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / n;
    const r = radius * (0.4 + 0.6 * Math.random());
    positions[node.id] = {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  });

  const ns = "http://www.w3.org/2000/svg";

  edges.forEach((edge) => {
    const a = positions[edge.source];
    const b = positions[edge.target];
    if (!a || !b) return;
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
    line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
    line.setAttribute("stroke", "#2A3138");
    line.setAttribute("stroke-width", "1.2");
    svg.appendChild(line);
  });

  nodes.forEach((node) => {
    const pos = positions[node.id];
    const color = typeColors[node.type] || "#8B95A1";
    const r = 6 + Math.min(node.degree, 6);

    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", pos.x); circle.setAttribute("cy", pos.y);
    circle.setAttribute("r", r);
    circle.setAttribute("fill", color);
    circle.setAttribute("opacity", "0.9");
    svg.appendChild(circle);

    const label = document.createElementNS(ns, "text");
    label.setAttribute("x", pos.x);
    label.setAttribute("y", pos.y - r - 6);
    label.setAttribute("fill", "#E8E6E1");
    label.setAttribute("font-family", "IBM Plex Mono");
    label.setAttribute("font-size", "10.5");
    label.setAttribute("text-anchor", "middle");
    label.textContent = node.label.length > 18 ? node.label.slice(0, 18) + "…" : node.label;
    svg.appendChild(label);
  });
}

// ---------- Compliance ----------
document.getElementById("runComplianceBtn").addEventListener("click", async () => {
  const box = document.getElementById("complianceResult");
  box.innerHTML = `<div class="empty-state">Scanning corpus for compliance gaps…</div>`;
  try {
    const res = await fetch(`${API}/api/compliance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (data.note) { box.innerHTML = `<div class="empty-state">${escapeHtml(data.note)}</div>`; return; }
    if (!data.gaps.length) { box.innerHTML = `<div class="empty-state">No compliance gaps detected in the current corpus.</div>`; return; }
    box.innerHTML = data.gaps
      .map(
        (g) => `<div class="gap-card">
          <div class="gap-title">${escapeHtml(g.title)}</div>
          <div class="gap-explanation">${escapeHtml(g.explanation)}</div>
          <span class="severity ${g.severity}">${g.severity}</span>
          <span style="font-family: var(--mono); font-size:11px; color:#8B95A1; margin-left:10px;">sources: ${(g.sources || []).join(", ")}</span>
        </div>`
      )
      .join("");
  } catch (err) {
    box.innerHTML = `<div class="result-box error">${escapeHtml(err.message)}</div>`;
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
