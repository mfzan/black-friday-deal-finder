// Verdict Friday — rendering and wiring.
//
// Builds the whole page from the deal data: the stats bar, the category
// pills, the deal grid, the cross-store table and the Trap Wall. Every
// control re-renders from the same state object, so the count line, the
// grid and the address bar can never disagree about what is shown.

import { CATEGORIES, CHECKED_LABEL, COMPARE_ROWS, DEALS, STORES, TRAP_WALL } from "./deals.js";
import { applyFilters, defaultState, stateFromUrl, stateToUrl } from "./filters.js";
import { countByVerdict, discountPct, formatPrice, formatSavings, totalOneOffSavings, verdictFor } from "./verdict.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const searchBox = document.getElementById("search");
const categoryRow = document.getElementById("category-pills");
const storeSelect = document.getElementById("store-filter");
const minSelect = document.getElementById("min-discount");
const sortSelect = document.getElementById("sort-order");
const modal = document.getElementById("deal-modal");
const modalBody = document.getElementById("modal-body");

let state = stateFromUrl(window.location.search);

export function renderStats() {
  const counts = countByVerdict(DEALS);
  document.getElementById("stat-deals").textContent = String(DEALS.length);
  document.getElementById("stat-categories").textContent = String(CATEGORIES.length);
  document.getElementById("stat-stores").textContent = String(STORES.length);
  document.getElementById("stat-savings").textContent =
    "$" + Math.round(totalOneOffSavings(DEALS)).toLocaleString("en-US");
  document.getElementById("stat-real").textContent = String(counts.REAL_DEAL);
}

export function renderCategoryPills() {
  categoryRow.innerHTML = "";
  const all = ["All", ...CATEGORIES];
  for (const category of all) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pill" + (state.category === category ? " active" : "");
    button.textContent = category === "All" ? "All categories" : category;
    button.setAttribute("aria-pressed", state.category === category ? "true" : "false");
    button.addEventListener("click", () => {
      state.category = category;
      syncAndRender();
    });
    categoryRow.appendChild(button);
  }
}

export function renderStoreOptions() {
  storeSelect.innerHTML = "";
  for (const store of ["All", ...STORES]) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store === "All" ? "All stores" : store;
    storeSelect.appendChild(option);
  }
  storeSelect.value = state.store;
}

function verdictChip(deal) {
  const verdict = verdictFor(deal);
  const chip = document.createElement("span");
  chip.className = "verdict verdict-" + verdict.label.toLowerCase().replace(" ", "-");
  chip.textContent = verdict.label;
  return chip;
}

export function dealCard(deal) {
  const card = document.createElement("article");
  card.className = "deal-card";
  card.tabIndex = 0;

  const top = document.createElement("div");
  top.className = "card-top";
  const store = document.createElement("span");
  store.className = "store-chip";
  store.textContent = deal.store;
  const category = document.createElement("span");
  category.className = "category-tag";
  category.textContent = deal.category;
  top.append(store, category);

  const name = document.createElement("h3");
  name.className = "deal-name";
  name.textContent = deal.name;

  const prices = document.createElement("div");
  prices.className = "prices";
  const sale = document.createElement("span");
  sale.className = "sale-price";
  sale.textContent = formatPrice(deal.sale, deal.monthly);
  const usual = document.createElement("span");
  usual.className = "usual-price";
  usual.textContent = formatPrice(deal.usual, deal.monthly);
  const pct = document.createElement("span");
  pct.className = "pct-badge";
  pct.textContent = "-" + discountPct(deal) + "%";
  prices.append(sale, usual, pct);

  const saving = document.createElement("p");
  saving.className = "saving-line";
  saving.textContent = formatSavings(deal);

  const verdictRow = document.createElement("div");
  verdictRow.className = "verdict-row";
  verdictRow.appendChild(verdictChip(deal));
  const why = document.createElement("p");
  why.className = "why-line";
  why.textContent = deal.why;
  verdictRow.appendChild(why);

  const meta = document.createElement("p");
  meta.className = "checked-line";
  meta.textContent = CHECKED_LABEL + " · Source: " + deal.source;

  const link = document.createElement("a");
  link.className = "store-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + deal.store + " →";

  card.append(top, name, prices, saving, verdictRow, meta, link);
  card.addEventListener("click", (event) => {
    if (event.target === link) return;
    openDealModal(deal);
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter") openDealModal(deal);
  });
  return card;
}

export function renderGrid() {
  const visible = applyFilters(DEALS, state);
  grid.innerHTML = "";
  for (const deal of visible) grid.appendChild(dealCard(deal));
  if (visible.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No deals match those filters. Clear the search or lower the minimum discount.";
    grid.appendChild(empty);
  }
  countLine.textContent =
    "Showing " + visible.length + " of " + DEALS.length + " deals" +
    (state.minPct > 0 ? " · " + state.minPct + "% off or more" : "") +
    (state.category !== "All" ? " · " + state.category : "") +
    (state.store !== "All" ? " · " + state.store : "");
}

export function renderCompareTable() {
  const body = document.getElementById("compare-body");
  body.innerHTML = "";
  for (const row of COMPARE_ROWS) {
    const tr = document.createElement("tr");
    const cheaper = row.aPrice < row.bPrice ? "a" : row.bPrice < row.aPrice ? "b" : "tie";
    const cells = [
      row.product,
      row.aStore + " — " + formatPrice(row.aPrice),
      row.bStore + " — " + formatPrice(row.bPrice),
      cheaper === "tie" ? "Tie" : cheaper === "a" ? row.aStore + " wins" : row.bStore + " wins",
    ];
    cells.forEach((text, index) => {
      const td = document.createElement(index === 0 ? "th" : "td");
      td.scope = index === 0 ? "row" : undefined;
      td.textContent = text;
      if ((index === 1 && cheaper === "a") || (index === 2 && cheaper === "b")) td.className = "winner";
      tr.appendChild(td);
    });
    body.appendChild(tr);
    const noteRow = document.createElement("tr");
    const noteCell = document.createElement("td");
    noteCell.colSpan = 4;
    noteCell.className = "compare-note";
    noteCell.textContent = row.note;
    noteRow.appendChild(noteCell);
    body.appendChild(noteRow);
  }
}

export function renderTrapWall() {
  const wall = document.getElementById("trap-wall");
  wall.innerHTML = "";
  for (const trap of TRAP_WALL) {
    const card = document.createElement("article");
    card.className = "trap-card";
    const tag = document.createElement("span");
    tag.className = "trap-tag";
    tag.textContent = trap.tag;
    const title = document.createElement("h3");
    title.textContent = trap.title;
    const body = document.createElement("p");
    body.textContent = trap.body;
    card.append(tag, title, body);
    wall.appendChild(card);
  }
}

export function openDealModal(deal) {
  const verdict = verdictFor(deal);
  modalBody.innerHTML = "";
  const heading = document.createElement("h2");
  heading.textContent = deal.name;
  const verdictLine = document.createElement("p");
  verdictLine.className = "modal-verdict";
  verdictLine.textContent = "Verdict: " + verdict.label + " — " + verdict.blurb;
  const priceLine = document.createElement("p");
  priceLine.className = "modal-prices";
  priceLine.textContent =
    formatPrice(deal.sale, deal.monthly) + " (was " + formatPrice(deal.usual, deal.monthly) + ") · -" +
    discountPct(deal) + "% · " + formatSavings(deal);
  const why = document.createElement("p");
  why.textContent = deal.why;
  const meta = document.createElement("p");
  meta.className = "checked-line";
  meta.textContent = CHECKED_LABEL + " · Source: " + deal.source + " · Store: " + deal.store;
  const link = document.createElement("a");
  link.className = "store-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + deal.store + " →";
  modalBody.append(heading, verdictLine, priceLine, why, meta, link);
  modal.showModal();
}

function syncAndRender() {
  history.replaceState(null, "", stateToUrl(state));
  searchBox.value = state.q;
  storeSelect.value = state.store;
  minSelect.value = String(state.minPct);
  sortSelect.value = state.sort;
  renderCategoryPills();
  renderGrid();
}

function wireControls() {
  searchBox.value = state.q;
  searchBox.addEventListener("input", () => {
    state.q = searchBox.value;
    syncAndRender();
  });
  storeSelect.addEventListener("change", () => {
    state.store = storeSelect.value;
    syncAndRender();
  });
  minSelect.addEventListener("change", () => {
    state.minPct = Number.parseInt(minSelect.value, 10) || 0;
    syncAndRender();
  });
  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    syncAndRender();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    state = defaultState();
    syncAndRender();
  });
  document.getElementById("modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
}

renderStats();
renderStoreOptions();
wireControls();
renderCategoryPills();
renderGrid();
renderCompareTable();
renderTrapWall();
