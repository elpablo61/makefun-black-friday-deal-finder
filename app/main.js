// Deal Patrol's front end: hash routing, search, category/store/discount
// filters and sorting, all client-side over the deals in data.js. Nothing
// is fetched: the whole board ships as static files.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal's page
//
// The board also reads its filters from the hash, so a filtered view can be
// linked to: #/?q=LEGO, #/?category=Toys&minoff=50,
// #/?store=Best+Buy&sort=discount. Parameters apply when the hash changes
// (or on first load), never while the shopper types, so typing in the search
// box is never clobbered by the address bar.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, META, deals } from "./data.js";
import { dealPage, listPage, missingPage, percentOff, saveAmount } from "./views.js";

const app = document.getElementById("app");

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

const state = {
  query: "",
  category: "All",
  store: "All stores",
  minOff: 0,
  sort: "best",
};

const stores = [...new Set(deals.map((d) => d.store))].sort();

function matches(d) {
  if (state.category !== "All" && d.category !== state.category) return false;
  if (state.store !== "All stores" && d.store !== state.store) return false;
  if (percentOff(d) < state.minOff) return false;
  const q = state.query.trim().toLowerCase();
  if (q && !`${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
  return true;
}

function sortDeals(list) {
  const copy = [...list];
  if (state.sort === "discount") return copy.sort((a, b) => percentOff(b) - percentOff(a));
  if (state.sort === "saving") return copy.sort((a, b) => saveAmount(b) - saveAmount(a));
  if (state.sort === "lowprice") return copy.sort((a, b) => a.price - b.price);
  return copy.sort(
    (a, b) =>
      VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
      percentOff(b) - percentOff(a),
  );
}

function wireControls() {
  const search = document.getElementById("search");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      render();
      const again = document.getElementById("search");
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    });
  }
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      render();
    });
  });
  const store = document.getElementById("store");
  if (store) store.addEventListener("change", () => { state.store = store.value; render(); });
  const minOff = document.getElementById("minoff");
  if (minOff) minOff.addEventListener("change", () => { state.minOff = Number(minOff.value); render(); });
  const sort = document.getElementById("sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; render(); });
  const clear = document.getElementById("clear-filters");
  if (clear) {
    clear.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      state.store = "All stores";
      state.minOff = 0;
      state.sort = "best";
      render();
    });
  }
}

function applyHashParams() {
  const query = location.hash.split("?")[1];
  if (!query) return;
  const params = new URLSearchParams(query);
  const q = params.get("q");
  if (q !== null) state.query = q;
  const category = params.get("category");
  if (category && (category === "All" || CATEGORIES.includes(category))) state.category = category;
  const store = params.get("store");
  if (store && (store === "All stores" || stores.includes(store))) state.store = store;
  const minOff = Number(params.get("minoff"));
  if ([0, 20, 30, 40, 50].includes(minOff)) state.minOff = minOff;
  const sort = params.get("sort");
  if (sort && ["best", "discount", "saving", "lowprice"].includes(sort)) state.sort = sort;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Patrol`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "Deal Patrol — Black Friday deals, checked 27 Nov 2026";
    const shown = sortDeals(deals.filter(matches));
    app.innerHTML = listPage(shown, deals.length, state, stores);
    wireControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", () => {
  applyHashParams();
  render();
});
applyHashParams();
render();
