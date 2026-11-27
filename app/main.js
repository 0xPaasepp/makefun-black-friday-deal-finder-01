// Dealforge router: the list with search and filters, and one page per deal, on
// hash routes. The filter state lives in the hash query, so a filtered view has
// its own address and the toolbar always reflects the address shown.
//
//   #/                          the deal list
//   #/?q=airpods&cat=Audio     the list, filtered
//   #/deal/<id>                one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, readState, writeState } from "./filters.js";
import { detailPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Dealforge`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    const state = readState(location.hash);
    const shown = applyFilters(deals, state);
    document.title = "Dealforge — Black Friday Deal Finder";
    app.innerHTML = listPage(deals, shown, state);
    wireToolbar(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireToolbar(state) {
  const go = (next) => {
    location.hash = writeState(next);
  };
  const search = document.getElementById("search");
  const storeFilter = document.getElementById("store-filter");
  const minFilter = document.getElementById("min-filter");
  const sortFilter = document.getElementById("sort-filter");
  document.getElementById("search-go").addEventListener("click", () => {
    go({ ...state, q: search.value });
  });
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") go({ ...state, q: search.value });
  });
  storeFilter.addEventListener("change", () => go({ ...state, store: storeFilter.value }));
  minFilter.addEventListener("change", () => go({ ...state, min: Number(minFilter.value) }));
  sortFilter.addEventListener("change", () => go({ ...state, sort: sortFilter.value }));
  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => go({ ...state, cat: chip.dataset.cat }));
  }
}

window.addEventListener("hashchange", render);
render();
