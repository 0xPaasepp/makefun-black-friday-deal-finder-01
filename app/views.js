// HTML for Dealforge's pages, built from the deal data. Every value is escaped
// before it goes into the page.

import { CHECKED_AT, deals } from "./data.js";
import {
  VERDICTS,
  categories,
  checkedLabel,
  money,
  percentOff,
  saved,
  stores,
  totals,
} from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function verdictChip(deal) {
  return `<span class="verdict verdict-${deal.verdict}">${escape(VERDICTS[deal.verdict])}</span>`;
}

function card(deal) {
  return `<li class="deal-card">
  <div class="card-top"><span class="store-tag">${escape(deal.store)}</span><span class="off-badge">${percentOff(deal)}% off</span></div>
  <div class="card-body">
    <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h2>
    <p class="category">${escape(deal.category)}</p>
    <p class="price-row"><span class="price-now">${money(deal.price)}</span><span class="price-was"><s>${money(deal.was)}</s></span></p>
    <p class="save-line">Save ${money(saved(deal))}</p>
    ${verdictChip(deal)}
    <p class="checked-line">Checked ${checkedLabel(deal.checked)} &middot; ${escape(deal.source)}</p>
    <div class="card-actions">
      <a class="btn btn-primary" href="${escape(deal.url)}" target="_blank" rel="noopener">View at ${escape(deal.store)}</a>
      <a class="btn btn-ghost" href="#/deal/${encodeURIComponent(deal.id)}">Details</a>
    </div>
  </div>
</li>`;
}

export function listPage(all, shown, state) {
  const t = totals(all);
  const cats = categories(all);
  const sts = stores(all);
  const sortOptions = [
    ["discount", "Biggest discount"],
    ["savings", "Most dollars saved"],
    ["price", "Lowest price"],
    ["verdict", "Best verdict first"],
  ];
  const minOptions = [0, 30, 40, 50, 60];
  const chips = cats
    .map(
      (c) =>
        `<button class="chip" type="button" data-cat="${escape(c)}" aria-pressed="${state.cat === c}">${escape(c)}</button>`,
    )
    .join("");
  const rows = shown.length === 0
    ? `<li class="empty"><strong>No deal matches.</strong><br>Try a different search, category or discount.</li>`
    : shown.map(card).join("");
  const activeBits = [];
  if (state.q) activeBits.push(`matching &ldquo;${escape(state.q)}&rdquo;`);
  if (state.cat !== "All") activeBits.push(`in ${escape(state.cat)}`);
  if (state.store !== "All") activeBits.push(`at ${escape(state.store)}`);
  if (state.min > 0) activeBits.push(`${state.min}% off or more`);
  const line = shown.length === all.length
    ? `<b>${shown.length} deals</b> &middot; sorted by ${escape(sortOptions.find(([v]) => v === state.sort)?.[1] ?? "biggest discount")}`
    : `<b>${shown.length} of ${all.length} deals</b>${activeBits.length ? " " + activeBits.join(" &middot; ") : ""}`;
  return `<section class="stats" aria-label="Deal summary">
  <div class="stat"><b>${t.count}</b><span>verified deals</span></div>
  <div class="stat"><b class="green">${money(t.totalSaved)}</b><span>total savings</span></div>
  <div class="stat"><b class="amber">${t.bestOff}%</b><span>biggest discount</span></div>
  <div class="stat"><b>${t.lows}</b><span>all-time lows</span></div>
</section>
<div class="toolbar">
  <div class="search-row">
    <label class="search-box"><input id="search" type="search" placeholder="Search deals, stores, categories&hellip;" value="${escape(state.q)}" aria-label="Search deals"><button id="search-go" type="button">Search</button></label>
    <select id="store-filter" aria-label="Filter by store">
      <option value="All"${state.store === "All" ? " selected" : ""}>All stores</option>
      ${sts.map((s) => `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`).join("")}
    </select>
    <select id="min-filter" aria-label="Filter by minimum discount">
      ${minOptions.map((m) => `<option value="${m}"${state.min === m ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`).join("")}
    </select>
    <select id="sort-filter" aria-label="Sort deals">
      ${sortOptions.map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${escape(label)}</option>`).join("")}
    </select>
  </div>
  <div class="chips" role="group" aria-label="Filter by category">
    <button class="chip" type="button" data-cat="All" aria-pressed="${state.cat === "All"}">All categories</button>
    ${chips}
  </div>
</div>
<p class="result-line">${line}</p>
<ul class="deals">${rows}</ul>
<section class="method">
  <h2>How the verdicts work</h2>
  <p>Every deal carries an honest signal, not just a percentage:</p>
  <ul>
    <li><strong>All-time low</strong> — the lowest price the deal trackers have seen for it.</li>
    <li><strong>Strong deal</strong> — a big cut, at or near the lowest price.</li>
    <li><strong>Good deal</strong> — a solid cut worth buying if you want it.</li>
    <li><strong>Routine sale</strong> — a small or first cut; the discount is real, the bargain is thin.</li>
  </ul>
  <p>All ${all.length} prices were checked on 27 Nov 2026 (${checkedLabel(CHECKED_AT)}) at the named store or in the named deals source. Prices move fast and stock runs out &mdash; open the store link to confirm before you pay.</p>
</section>`;
}

export function detailPage(deal) {
  const others = deal.group
    ? deals.filter((d) => d.group === deal.group && d.id !== deal.id)
    : [];
  const compare = others.length
    ? `<section class="compare">
  <h2>Same product, another store</h2>
  <table>
    <thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead>
    <tbody>
      <tr><td>${escape(deal.store)}</td><td>${money(deal.price)}</td><td>${percentOff(deal)}% off</td><td>${deal.price <= Math.min(...others.map((o) => o.price)) ? '<span class="best">Best price</span>' : ""}</td></tr>
      ${others.map((o) => `<tr><td>${escape(o.store)}</td><td>${money(o.price)}</td><td>${percentOff(o)}% off</td><td>${o.price < deal.price ? '<span class="best">Best price</span>' : ""}</td></tr>`).join("")}
    </tbody>
  </table>
  <p><a href="#/deal/${encodeURIComponent(others[0].id)}">See the ${escape(others[0].store)} listing</a></p>
</section>`
    : "";
  return `<p><a class="back-link" href="#/">&larr; All deals</a></p>
<article class="detail">
  <span class="store-tag">${escape(deal.store)}</span>
  <h1>${escape(deal.title)}</h1>
  <p class="category">${escape(deal.category)}</p>
  <div class="detail-prices">
    <span class="price-now">${money(deal.price)}</span>
    <span class="price-was">usually <s>${money(deal.was)}</s></span>
    <span class="off-badge">${percentOff(deal)}% off</span>
  </div>
  <p class="save-line">You save ${money(saved(deal))}</p>
  <div class="verdict-box">
    <h2>${escape(VERDICTS[deal.verdict])}</h2>
    <p>${escape(deal.evidence)}</p>
  </div>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(deal.store)}</dd>
    <dt>Category</dt><dd>${escape(deal.category)}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escape(deal.source)}</dd>
  </dl>
  <div class="detail-actions">
    <a class="btn btn-primary" href="${escape(deal.url)}" target="_blank" rel="noopener">Buy it at ${escape(deal.store)} &rarr;</a>
    <a class="btn btn-ghost" href="#/">Back to all deals</a>
  </div>
  ${compare}
</article>`;
}

export function missingPage() {
  return `<p><a class="back-link" href="#/">&larr; All deals</a></p>
<article class="detail"><h1>Deal not found</h1>
<p>There is no deal at this address. It may have sold out or the link may be mistyped.</p>
<p><a href="#/">See all ${deals.length} deals</a></p></article>`;
}
