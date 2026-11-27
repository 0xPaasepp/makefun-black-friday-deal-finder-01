// Filtering, sorting and deal math for Dealforge. Pure functions over the deal list,
// so the list page and the detail page agree on every number shown.

export const VERDICTS = {
  low: "All-time low",
  strong: "Strong deal",
  good: "Good deal",
  routine: "Routine sale",
};

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

export function money(n) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function checkedLabel(iso) {
  return (
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

// One filter state, read from and written back to the hash query so a filtered
// view has its own address (and a screenshot can open it directly).
export function readState(hash) {
  const query = new URLSearchParams(hash.split("?")[1] ?? "");
  return {
    q: query.get("q") ?? "",
    cat: query.get("cat") ?? "All",
    store: query.get("store") ?? "All",
    min: Number(query.get("min") ?? 0) || 0,
    sort: query.get("sort") ?? "discount",
  };
}

export function writeState(state) {
  const query = new URLSearchParams();
  if (state.q) query.set("q", state.q);
  if (state.cat !== "All") query.set("cat", state.cat);
  if (state.store !== "All") query.set("store", state.store);
  if (state.min > 0) query.set("min", String(state.min));
  if (state.sort !== "discount") query.set("sort", state.sort);
  const qs = query.toString();
  return "#/" + (qs ? "?" + qs : "");
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  const shown = deals.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.min) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const byDiscount = (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a);
  const bySavings = (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a);
  const byPrice = (a, b) => a.price - b.price || percentOff(b) - percentOff(a);
  const byVerdict = (a, b) => {
    const rank = { low: 0, strong: 1, good: 2, routine: 3 };
    return rank[a.verdict] - rank[b.verdict] || percentOff(b) - percentOff(a);
  };
  const sorts = { discount: byDiscount, savings: bySavings, price: byPrice, verdict: byVerdict };
  return [...shown].sort(sorts[state.sort] ?? byDiscount);
}

export function totals(deals) {
  return {
    count: deals.length,
    totalSaved: deals.reduce((sum, d) => sum + saved(d), 0),
    bestOff: Math.max(...deals.map(percentOff)),
    lows: deals.filter((d) => d.verdict === "low").length,
  };
}
