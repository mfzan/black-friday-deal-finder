// Verdict Friday — search, filter and sort.
//
// One pure function, applyFilters, takes the full deal list and a state
// object and returns the deals a shopper should see, in order. The page
// never mutates the deal list itself, so clearing the filters always
// brings every deal back.

import { discountPct, savings, verdictRank } from "./verdict.js";

export const SORTS = {
  best: { label: "Best verdict first", apply: sortByBest },
  pct: { label: "Biggest % off", apply: sortByPct },
  saving: { label: "Biggest $ saving", apply: sortBySaving },
  price: { label: "Lowest price", apply: sortByPrice },
  name: { label: "Name A–Z", apply: sortByName },
};

export function defaultState() {
  return { q: "", category: "All", store: "All", minPct: 0, sort: "best" };
}

// Read the starting state from the address bar, so a filtered view is a
// real, shareable state of the page (?cat=Gaming&min=50&sort=pct).
export function stateFromUrl(search) {
  const state = defaultState();
  const params = new URLSearchParams(search || "");
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat")) state.category = params.get("cat");
  if (params.get("store")) state.store = params.get("store");
  const min = Number.parseInt(params.get("min") || "0", 10);
  if (Number.isFinite(min) && min > 0) state.minPct = min;
  if (params.get("sort") && SORTS[params.get("sort")]) state.sort = params.get("sort");
  return state;
}

export function stateToUrl(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minPct > 0) params.set("min", String(state.minPct));
  if (state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  return query ? "?" + query : window.location.pathname;
}

function matchesQuery(deal, q) {
  if (!q) return true;
  const haystack = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
  return q.toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
}

export function applyFilters(deals, state) {
  const visible = deals.filter((deal) => {
    if (!matchesQuery(deal, state.q)) return false;
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minPct) return false;
    return true;
  });
  return SORTS[state.sort].apply(visible);
}

function sortByBest(deals) {
  return [...deals].sort((a, b) => {
    const rank = verdictRank(a) - verdictRank(b);
    if (rank !== 0) return rank;
    return discountPct(b) - discountPct(a);
  });
}

function sortByPct(deals) {
  return [...deals].sort((a, b) => discountPct(b) - discountPct(a));
}

function sortBySaving(deals) {
  return [...deals].sort((a, b) => savings(b) - savings(a));
}

function sortByPrice(deals) {
  return [...deals].sort((a, b) => a.sale - b.sale);
}

function sortByName(deals) {
  return [...deals].sort((a, b) => a.name.localeCompare(b.name));
}
