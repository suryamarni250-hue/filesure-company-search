(() => {
  "use strict";
  const DATA_URL = "./data/companies.csv";
  const PAGE_SIZE = 10;
  const $ = (id) => document.getElementById(id);
  const els = {
    search: $("searchInput"), clear: $("clearButton"), state: $("stateFilter"),
    status: $("statusFilter"), count: $("recordCount"), message: $("statusMessage"),
    meta: $("resultsMeta"), results: $("results"), empty: $("emptyState"),
    error: $("loadError"), errorText: $("errorText"), pagination: $("pagination"),
    prev: $("prevPage"), next: $("nextPage"), pageLabel: $("pageLabel")
  };
  let companies = [], fuse = null, page = 1, currentResults = [];

  const normalize = (value) => String(value ?? "").trim();
  const keyify = (value) => normalize(value).toLowerCase().replace(/[^a-z0-9]/g, "");
  function findValue(row, candidates) {
    const keys = Object.keys(row || {});
    for (const candidate of candidates) {
      const match = keys.find(k => keyify(k) === keyify(candidate));
      if (match && normalize(row[match])) return normalize(row[match]);
    }
    return "";
  }
  function mapRow(row, index) {
    const name = findValue(row, ["company_name","company name","name","legal_name","company"]);
    const cin = findValue(row, ["cin","llpin","company_number","registration_number","registration no","company identification number"]);
    const oldName = findValue(row, ["old_name","old name","previous_name","previous name","former_name","former name","formerly_known_as"]);
    const state = findValue(row, ["state","registered_state","registered office state","office_state"]);
    const status = findValue(row, ["company_status","status","llp_status","company status"]);
    const type = findValue(row, ["company_type","type","class","company category","category"]);
    const incorporation = findValue(row, ["date_of_incorporation","incorporation_date","date of incorporation","incorporated_on","incorporated"]);
    const city = findValue(row, ["city","registered_city","district"]);
    const roc = findValue(row, ["roc","registrar_of_companies"]);
    const address = findValue(row, ["registered_address","registered office address","address"]);
    const paidUpCapital = findValue(row, ["paid_up_capital_inr","paid up capital","paid_up_capital"]);
    return { ...row, _id: index, name, cin, oldName, state, status, type, incorporation, city, roc, address, paidUpCapital };
  }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function statusClass(status) {
    const s = status.toLowerCase();
    if (/active|registered/.test(s)) return "";
    if (/strike|dissolv|closed|inactive|liquidat/.test(s)) return "inactive";
    return "other";
  }
  function buildFuse() {
    const keys = ["name","oldName","cin","state","status","city","roc","address"];
    fuse = new Fuse(companies, { keys: keys.map(name => ({name, weight: name === "cin" ? 1 : name === "name" ? 0.95 : name === "oldName" ? 0.85 : 0.35})), threshold: 0.38, ignoreLocation: true, minMatchCharLength: 2, includeScore: true });
  }
  function fillFilters() {
    const states = [...new Set(companies.map(c => c.state).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    const statuses = [...new Set(companies.map(c => c.status).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    states.forEach(v => els.state.add(new Option(v,v)));
    statuses.forEach(v => els.status.add(new Option(v,v)));
  }
  function renderCard(c, score) {
    const fields = [
      ["CIN / LLPIN", c.cin], ["REGISTERED STATE", c.state], ["INCORPORATED", c.incorporation],
      ["PAID-UP CAPITAL", c.paidUpCapital ? `₹${Number(c.paidUpCapital).toLocaleString("en-IN")}` : ""], ["CITY", c.city], ["ROC", c.roc], ["ENTITY TYPE", c.type]
    ].filter(item => item[1]);
    const details = fields.length ? fields.map(([label,value]) => `<div><div class="detail-label">${escapeHTML(label)}</div><div class="detail-value">${escapeHTML(value)}</div></div>`).join("") : `<div><div class="detail-label">RECORD DETAILS</div><div class="detail-value">No additional details supplied</div></div>`;
    const old = c.oldName ? `<div class="old-name"><strong>Former name:</strong> ${escapeHTML(c.oldName)}</div>` : "";
    const match = score !== undefined && score < 0.25 ? `<span class="match-tag">Strong match</span>` : "";
    return `<article class="company-card">
      <div class="card-top"><div><h3 class="company-name">${escapeHTML(c.name || "Name not available")}</h3><div class="company-type">${escapeHTML(c.type || "Company / LLP record")}</div></div>
      ${c.status ? `<span class="status-badge ${statusClass(c.status)}">${escapeHTML(c.status)}</span>` : ""}</div>
      <div class="card-details">${details}</div>${old}${match}
    </article>`;
  }
  function getResults() {
    const query = normalize(els.search.value).slice(0,180);
    let list;
    if (query.length >= 2) list = fuse.search(query).map(r => ({...r.item, _score:r.score}));
    else list = companies.map(c => ({...c, _score:1}));
    const state = els.state.value, status = els.status.value;
    return list.filter(c => (!state || c.state === state) && (!status || c.status === status));
  }
  function render() {
    if (!companies.length) return;
    page = 1;
    currentResults = getResults();
    drawPage();
  }
  function drawPage() {
    const total = currentResults.length, pages = Math.max(1, Math.ceil(total/PAGE_SIZE));
    page = Math.min(page,pages);
    els.count.textContent = `${total.toLocaleString("en-IN")} ${total === 1 ? "record" : "records"}`;
    els.message.hidden = true; els.error.hidden = true;
    els.meta.hidden = false;
    const query = normalize(els.search.value);
    els.meta.textContent = query.length >= 2 ? `Showing matches for “${query.slice(0,70)}${query.length>70?"…":""}”` : "Browse all available company records";
    els.empty.hidden = total !== 0;
    els.results.hidden = total === 0;
    els.pagination.hidden = total <= PAGE_SIZE;
    if (!total) { els.results.innerHTML = ""; return; }
    const start = (page-1)*PAGE_SIZE;
    els.results.innerHTML = currentResults.slice(start,start+PAGE_SIZE).map(c=>renderCard(c,c._score)).join("");
    els.pageLabel.textContent = `Page ${page} of ${pages}`;
    els.prev.disabled = page === 1; els.next.disabled = page === pages;
  }
  async function loadData() {
    els.error.hidden = true; els.empty.hidden = true; els.results.hidden = true;
    els.message.hidden = false; els.message.innerHTML = `<span class="loader"></span> Preparing company records…`;
    try {
      if (!window.Papa || !window.Fuse) throw new Error("Search libraries did not load. Check your internet connection and refresh.");
      const response = await fetch(DATA_URL, {cache:"no-store"});
      if (!response.ok) throw new Error(`Could not read ${DATA_URL} (HTTP ${response.status}).`);
      const csv = await response.text();
      const parsed = Papa.parse(csv, {header:true, skipEmptyLines:true, transformHeader:h=>h.trim()});
      if (parsed.errors.length && !parsed.data.length) throw new Error("The CSV file could not be parsed. Please check its format.");
      if (!parsed.meta.fields || !parsed.meta.fields.length) throw new Error("The CSV appears to be empty or has no header row.");
      companies = parsed.data.map(mapRow).filter(c => c.name || c.cin);
      if (!companies.length) throw new Error("No usable company rows were found. Check the CSV column names and data.");
      buildFuse(); fillFilters(); els.search.disabled = false; render();
    } catch (err) {
      els.message.hidden = true; els.error.hidden = false; els.count.textContent = "Unavailable";
      els.errorText.textContent = `${err.message} Add the original companies.csv file to the project's data folder.`;
      console.error(err);
    }
  }
  let debounce;
  els.search.addEventListener("input", () => {
    els.clear.hidden = !els.search.value;
    clearTimeout(debounce); debounce = setTimeout(render, 160);
  });
  els.clear.addEventListener("click", () => { els.search.value=""; els.clear.hidden=true; els.search.focus(); render(); });
  els.state.addEventListener("change", render);
  els.status.addEventListener("change", render);
  $("resetButton").addEventListener("click", reset);
  $("emptyReset").addEventListener("click", reset);
  $("retryButton").addEventListener("click", loadData);
  document.querySelectorAll(".hint").forEach(btn => btn.addEventListener("click", () => {
    const q = btn.dataset.query === "CIN" ? "" : btn.dataset.query;
    els.search.value = q; els.search.focus(); els.clear.hidden = !q; render();
  }));
  function reset() { els.search.value=""; els.clear.hidden=true; els.state.value=""; els.status.value=""; render(); }
  els.prev.addEventListener("click",()=>{if(page>1){page--;drawPage();}});
  els.next.addEventListener("click",()=>{if(page<Math.ceil(currentResults.length/PAGE_SIZE)){page++;drawPage();}});
  els.search.disabled = true;
  loadData();
})();
