// Verdict Friday — the verdict scale and the price maths.
//
// One scale, applied the same way to every deal, so a verdict is a
// calculation, not a mood:
//   REAL DEAL  40% off or more — a genuine blowout.
//   SOLID      20–39% off — a strong, honest cut.
//   FAIR       10–19% off — worth having, not worth rushing for.
//   MEH        under 10% — a real cut, but a small one.
// The verdict is computed from the two prices, never typed in by hand,
// so the discount, the saving and the verdict can never disagree.

export const VERDICTS = {
  REAL_DEAL: { label: "REAL DEAL", rank: 0, blurb: "A genuine blowout — 40% off or more." },
  SOLID: { label: "SOLID", rank: 1, blurb: "A strong, honest cut — 20–39% off." },
  FAIR: { label: "FAIR", rank: 2, blurb: "Worth having — 10–19% off." },
  MEH: { label: "MEH", rank: 3, blurb: "A real cut, but a small one — under 10%." },
};

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savings(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (pct >= 40) return VERDICTS.REAL_DEAL;
  if (pct >= 20) return VERDICTS.SOLID;
  if (pct >= 10) return VERDICTS.FAIR;
  return VERDICTS.MEH;
}

export function verdictRank(deal) {
  return verdictFor(deal).rank;
}

export function formatPrice(value, monthly) {
  const text = "$" + value.toFixed(2).replace(/\.00$/, "");
  return monthly ? text + "/mo" : text;
}

export function formatSavings(deal) {
  const saved = savings(deal);
  if (deal.monthly) return "Save $" + saved.toFixed(2) + "/mo";
  return "Save $" + saved.toFixed(2);
}

// Total one-off saving across every deal on the page (the monthly bundle
// is left out: its saving is $72 over 12 months, shown on its own card).
export function totalOneOffSavings(deals) {
  let total = 0;
  for (const deal of deals) {
    if (!deal.monthly) total += savings(deal);
  }
  return total;
}

export function countByVerdict(deals) {
  const counts = { REAL_DEAL: 0, SOLID: 0, FAIR: 0, MEH: 0 };
  for (const deal of deals) {
    const verdict = verdictFor(deal);
    for (const key of Object.keys(VERDICTS)) {
      if (VERDICTS[key] === verdict) counts[key] += 1;
    }
  }
  return counts;
}
