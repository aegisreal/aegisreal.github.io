/**
 * Vibecoding Pre-Ship Checklist
 * Interactive 50-point release-readiness tool
 */

const STORAGE_KEY = "vibecoding-pre-ship-checklist-v1";

const CATEGORIES = [
  {
    id: "security",
    title: "1. Identity, Access & Application Security",
    items: [
      { id: 1, label: "Authentication" },
      { id: 2, label: "Authorization" },
      { id: 3, label: "Role-based access control (RBAC)" },
      { id: 4, label: "API security" },
      { id: 5, label: "Input validation" },
      { id: 6, label: "SQL injection protection" },
      { id: 7, label: "Cross-site scripting (XSS) protection" },
      { id: 8, label: "Cross-site request forgery (CSRF) protection" },
      { id: 9, label: "CORS configuration" },
      { id: 10, label: "Rate limiting" },
      { id: 11, label: "Secret management" },
      { id: 12, label: "Environment variables" },
      { id: 13, label: "Database permissions" },
      { id: 14, label: "Data encryption" },
      { id: 15, label: "Session management" },
      { id: 16, label: "Password hashing" },
      { id: 17, label: "Dependency scanning" },
      { id: 18, label: "HTTPS configuration" },
    ],
  },
  {
    id: "payments",
    title: "2. Payments & Integrations",
    items: [
      { id: 19, label: "Payment verification" },
      { id: 20, label: "Webhook security" },
    ],
  },
  {
    id: "ux",
    title: "3. User Experience, Accessibility & Compatibility",
    items: [
      { id: 21, label: "Mobile responsiveness" },
      { id: 22, label: "Cross-browser compatibility" },
      { id: 23, label: "Loading states" },
      { id: 24, label: "Empty states" },
      { id: 25, label: "Form validation" },
      { id: 26, label: "Accessibility" },
    ],
  },
  {
    id: "performance",
    title: "4. Performance & Discoverability",
    items: [
      { id: 27, label: "Code optimization" },
      { id: 28, label: "Image optimization" },
      { id: 29, label: "Lazy loading" },
      { id: 30, label: "Caching" },
      { id: 31, label: "Database indexing" },
      { id: 32, label: "Pagination" },
      { id: 33, label: "SEO optimization" },
    ],
  },
  {
    id: "testing",
    title: "5. Testing & Quality Assurance",
    items: [
      { id: 34, label: "Unit testing" },
      { id: 35, label: "Integration testing" },
      { id: 36, label: "End-to-end testing" },
      { id: 37, label: "Load testing" },
      { id: 38, label: "Security testing" },
    ],
  },
  {
    id: "ops",
    title: "6. Operations, Monitoring & Resilience",
    items: [
      { id: 39, label: "Database backups" },
      { id: 40, label: "Error logging" },
      { id: 41, label: "Uptime monitoring" },
      { id: 42, label: "Performance monitoring" },
      { id: 43, label: "CI/CD pipeline" },
      { id: 44, label: "Staging environment" },
      { id: 45, label: "Rollback strategy" },
      { id: 46, label: "Disaster recovery" },
      { id: 47, label: "Error handling" },
    ],
  },
  {
    id: "legal",
    title: "7. Privacy, Legal & User Rights",
    items: [
      { id: 48, label: "Privacy policy" },
      { id: 49, label: "Terms of service" },
      { id: 50, label: "Account deletion" },
    ],
  },
];

const STATUS = {
  PASS: "pass",
  FIX: "fix",
  NA: "na",
  PENDING: null,
};

// ----- State -----
let state = {
  projectName: "",
  version: "",
  reviewer: "",
  reviewDate: "",
  statuses: {}, // id -> "pass" | "fix" | "na" | null
  decision: "",
  notes: "",
  signoff: "",
  collapsed: {}, // category id -> boolean
};

// ----- Persistence -----
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...state, ...parsed };
    }
  } catch (e) {
    console.warn("Could not load saved progress", e);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Could not save progress", e);
  }
}

// ----- Helpers -----
function getAllItems() {
  return CATEGORIES.flatMap((c) => c.items);
}

function getStatus(id) {
  return state.statuses[id] ?? null;
}

function setStatus(id, status) {
  if (status === null) {
    delete state.statuses[id];
  } else {
    state.statuses[id] = status;
  }
  saveState();
  updateUI();
}

function computeStats() {
  const items = getAllItems();
  let pass = 0,
    fix = 0,
    na = 0,
    pending = 0;

  items.forEach((item) => {
    const s = getStatus(item.id);
    if (s === STATUS.PASS) pass++;
    else if (s === STATUS.FIX) fix++;
    else if (s === STATUS.NA) na++;
    else pending++;
  });

  const answered = pass + fix + na;
  const total = items.length;
  const pct = total === 0 ? 0 : Math.round((answered / total) * 100);

  // Category-level
  const catStats = CATEGORIES.map((cat) => {
    let cPass = 0,
      cFix = 0,
      cNa = 0,
      cPending = 0;
    cat.items.forEach((item) => {
      const s = getStatus(item.id);
      if (s === STATUS.PASS) cPass++;
      else if (s === STATUS.FIX) cFix++;
      else if (s === STATUS.NA) cNa++;
      else cPending++;
    });
    const cAnswered = cPass + cFix + cNa;
    const cTotal = cat.items.length;
    const cPct = cTotal === 0 ? 0 : Math.round((cAnswered / cTotal) * 100);
    return {
      id: cat.id,
      title: cat.title,
      pass: cPass,
      fix: cFix,
      na: cNa,
      pending: cPending,
      answered: cAnswered,
      total: cTotal,
      pct: cPct,
    };
  });

  return { pass, fix, na, pending, answered, total, pct, catStats };
}

function computeReadiness(stats) {
  if (stats.answered === 0) {
    return { label: "Not started", className: "not-started" };
  }
  if (stats.fix > 0) {
    return { label: "Ready after fixes", className: "after-fixes" };
  }
  if (stats.pending > 0) {
    return { label: "In progress", className: "not-started" };
  }
  // All answered and no fixes
  return { label: "Ready to ship", className: "ready" };
}

function getOutstandingIssues() {
  return getAllItems()
    .filter((item) => getStatus(item.id) === STATUS.FIX)
    .map((item) => `#${item.id} ${item.label}`);
}

// ----- Render -----
function renderChecklist() {
  const container = document.getElementById("checklist");
  container.innerHTML = "";

  CATEGORIES.forEach((cat) => {
    const isCollapsed = state.collapsed[cat.id] === true;
    const catEl = document.createElement("section");
    catEl.className = "category";
    catEl.dataset.cat = cat.id;

    const header = document.createElement("div");
    header.className = "category-header";
    header.setAttribute("role", "button");
    header.setAttribute("aria-expanded", String(!isCollapsed));
    header.innerHTML = `
      <div class="category-title">
        <span>${cat.title}</span>
      </div>
      <span class="category-meta" data-cat-meta="${cat.id}"></span>
    `;
    header.addEventListener("click", () => {
      state.collapsed[cat.id] = !state.collapsed[cat.id];
      saveState();
      renderChecklist();
      updateDashboard(); // keep meta numbers
    });

    const body = document.createElement("div");
    body.className = "category-body";
    if (isCollapsed) body.hidden = true;

    cat.items.forEach((item) => {
      const current = getStatus(item.id);
      const itemEl = document.createElement("div");
      itemEl.className = "item";
      itemEl.innerHTML = `
        <span class="item-num">${item.id}</span>
        <span class="item-label">${item.label}</span>
        <div class="status-group" role="group" aria-label="Status for ${item.label}">
          <button type="button" class="status-btn pass ${current === "pass" ? "active" : ""}" data-id="${item.id}" data-status="pass">Pass</button>
          <button type="button" class="status-btn fix ${current === "fix" ? "active" : ""}" data-id="${item.id}" data-status="fix">Fix</button>
          <button type="button" class="status-btn na ${current === "na" ? "active" : ""}" data-id="${item.id}" data-status="na">N/A</button>
        </div>
      `;
      body.appendChild(itemEl);
    });

    // Click handlers for status buttons
    body.querySelectorAll(".status-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.id);
        const status = btn.dataset.status;
        const current = getStatus(id);
        // Toggle off if same status clicked again
        setStatus(id, current === status ? null : status);
      });
    });

    catEl.appendChild(header);
    catEl.appendChild(body);
    container.appendChild(catEl);
  });
}

function updateDashboard() {
  const stats = computeStats();

  document.getElementById("overall-pct").textContent = `${stats.pct}%`;
  document.getElementById("overall-bar").style.width = `${stats.pct}%`;
  document.getElementById("stat-pass").textContent = stats.pass;
  document.getElementById("stat-fix").textContent = stats.fix;
  document.getElementById("stat-na").textContent = stats.na;
  document.getElementById("stat-pending").textContent = stats.pending;

  // Category progress bars
  const catContainer = document.getElementById("category-progress");
  catContainer.innerHTML = stats.catStats
    .map(
      (c) => `
    <div class="cat-row">
      <span class="cat-name">${c.title.replace(/^\d+\.\s*/, "")}</span>
      <div class="cat-bar-wrap">
        <div class="cat-bar"><div class="cat-bar-fill" style="width:${c.pct}%"></div></div>
        <span class="cat-pct">${c.pct}%</span>
      </div>
    </div>`
    )
    .join("");

  // Category header meta (answered/total)
  stats.catStats.forEach((c) => {
    const el = document.querySelector(`[data-cat-meta="${c.id}"]`);
    if (el) el.textContent = `${c.answered}/${c.total}`;
  });

  // Readiness
  const readiness = computeReadiness(stats);
  const valEl = document.getElementById("readiness-value");
  valEl.textContent = readiness.label;
  valEl.className = `readiness-value ${readiness.className}`;

  // Outstanding issues
  const issues = getOutstandingIssues();
  const section = document.getElementById("issues-section");
  const list = document.getElementById("issues-list");
  if (issues.length === 0) {
    section.hidden = true;
  } else {
    section.hidden = false;
    list.innerHTML = issues.map((i) => `<li>${i}</li>`).join("");
  }
}

function updateUI() {
  // Re-render status buttons by re-rendering checklist is heavy;
  // instead update active classes and dashboard
  document.querySelectorAll(".status-btn").forEach((btn) => {
    const id = Number(btn.dataset.id);
    const status = btn.dataset.status;
    const current = getStatus(id);
    btn.classList.toggle("active", current === status);
  });
  updateDashboard();
}

// ----- Meta fields -----
function bindMetaFields() {
  const fields = [
    { id: "project-name", key: "projectName" },
    { id: "project-version", key: "version" },
    { id: "reviewer", key: "reviewer" },
    { id: "review-date", key: "reviewDate" },
    { id: "notes", key: "notes" },
    { id: "signoff", key: "signoff" },
  ];

  fields.forEach(({ id, key }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = state[key] || "";
    el.addEventListener("input", () => {
      state[key] = el.value;
      saveState();
    });
  });

  // Decision radios
  document.querySelectorAll('input[name="decision"]').forEach((radio) => {
    if (state.decision === radio.value) radio.checked = true;
    radio.addEventListener("change", () => {
      state.decision = radio.value;
      saveState();
    });
  });
}

// ----- Reset -----
function resetAll() {
  if (!confirm("Reset all progress? This cannot be undone.")) return;
  state = {
    projectName: "",
    version: "",
    reviewer: "",
    reviewDate: "",
    statuses: {},
    decision: "",
    notes: "",
    signoff: "",
    collapsed: {},
  };
  saveState();
  // Clear form fields
  ["project-name", "project-version", "reviewer", "review-date", "notes", "signoff"].forEach(
    (id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    }
  );
  document.querySelectorAll('input[name="decision"]').forEach((r) => (r.checked = false));
  renderChecklist();
  updateDashboard();
}

// ----- PDF Export -----
function exportPDF() {
  if (typeof window.jspdf === "undefined") {
    alert("PDF library is still loading. Please try again in a second.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  let y = 16;

  const stats = computeStats();
  const issues = getOutstandingIssues();

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Vibecoding Pre-Ship Checklist", margin, y);
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text(
    "Your app isn't production-ready just because it works on localhost.",
    margin,
    y
  );
  y += 5;
  doc.text("AI can write your code. You're still responsible for what you ship.", margin, y);
  y += 9;
  doc.setTextColor(0);

  // Meta
  doc.setFontSize(10);
  const metaLines = [
    `Project: ${state.projectName || "—"}`,
    `Version: ${state.version || "—"}`,
    `Reviewer: ${state.reviewer || "—"}`,
    `Review date: ${state.reviewDate || "—"}`,
  ];
  metaLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 5;
  });
  y += 3;

  // Summary
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Summary", margin, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Progress: ${stats.pct}%  |  Pass: ${stats.pass}  |  Needs Fix: ${stats.fix}  |  N/A: ${stats.na}  |  Pending: ${stats.pending}`,
    margin,
    y
  );
  y += 5;
  const readiness = computeReadiness(stats);
  doc.text(`Release assessment: ${readiness.label}`, margin, y);
  if (state.decision) {
    y += 5;
    const decisionMap = {
      ready: "Ready to ship",
      "after-fixes": "Ready after fixes",
      "not-ready": "Not ready to ship",
    };
    doc.text(`Decision: ${decisionMap[state.decision] || state.decision}`, margin, y);
  }
  y += 8;

  // Outstanding issues
  if (issues.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Outstanding Issues", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    issues.forEach((issue) => {
      if (y > 270) {
        doc.addPage();
        y = 16;
      }
      doc.text(`• ${issue}`, margin + 2, y);
      y += 4.5;
    });
    y += 4;
  }

  // Full checklist table via autoTable
  const tableBody = [];
  CATEGORIES.forEach((cat) => {
    tableBody.push([
      { content: cat.title, colSpan: 3, styles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: "bold", fontSize: 9 } },
    ]);
    cat.items.forEach((item) => {
      const s = getStatus(item.id);
      let statusLabel = "—";
      if (s === "pass") statusLabel = "Pass";
      else if (s === "fix") statusLabel = "Needs Fix";
      else if (s === "na") statusLabel = "N/A";
      tableBody.push([String(item.id), item.label, statusLabel]);
    });
  });

  doc.autoTable({
    startY: y,
    head: [["#", "Review Item", "Status"]],
    body: tableBody,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8, cellPadding: 1.8 },
    headStyles: { fillColor: [14, 165, 233], textColor: 15, fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 12 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 28 },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 2) {
        const val = data.cell.raw;
        if (val === "Pass") data.cell.styles.textColor = [22, 163, 74];
        else if (val === "Needs Fix") data.cell.styles.textColor = [217, 119, 6];
        else if (val === "N/A") data.cell.styles.textColor = [100, 116, 139];
      }
    },
  });

  // Notes & sign-off
  let finalY = doc.lastAutoTable.finalY + 8;
  if (finalY > 250) {
    doc.addPage();
    finalY = 16;
  }

  if (state.notes) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Notes / Outstanding actions", margin, finalY);
    finalY += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const splitNotes = doc.splitTextToSize(state.notes, pageWidth - margin * 2);
    doc.text(splitNotes, margin, finalY);
    finalY += splitNotes.length * 4.5 + 4;
  }

  if (state.signoff) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Approval / Sign-off", margin, finalY);
    finalY += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(state.signoff, margin, finalY);
  }

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Vibecoding Pre-Ship Checklist · Page ${i} of ${pageCount}`,
      pageWidth / 2,
      290,
      { align: "center" }
    );
  }

  const filename = `vibecoding-checklist-${(state.projectName || "review").replace(/\s+/g, "-").toLowerCase()}-${state.version || "draft"}.pdf`;
  doc.save(filename);
}

// ----- Init -----
function init() {
  loadState();

  // Default review date to today if empty
  if (!state.reviewDate) {
    const today = new Date().toISOString().slice(0, 10);
    state.reviewDate = today;
  }

  renderChecklist();
  bindMetaFields();
  updateDashboard();

  document.getElementById("btn-reset").addEventListener("click", resetAll);
  document.getElementById("btn-export").addEventListener("click", exportPDF);
}

document.addEventListener("DOMContentLoaded", init);
