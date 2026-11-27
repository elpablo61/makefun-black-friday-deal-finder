// HTML for Deal Patrol's pages. Every value from the data is escaped before
// it reaches the page, so a deal title can never break the markup.

import { CATEGORIES, META } from "./data.js";

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saveAmount = (d) => d.was - d.price;

const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong deal",
  routine: "Routine sale",
};

const VERDICT_HINT = {
  "new-low": "The lowest price the source has tracked for this item.",
  strong: "A genuine cut of 25% or more off the usual price.",
  routine: "A real cut, but small or one this store runs often.",
};

export function verdictBadge(d) {
  return `<span class="verdict verdict-${escape(d.verdict)}">${escape(VERDICT_LABEL[d.verdict])}</span>`;
}

const checkedLine = (d) =>
  `Checked ${escape(META.checkedLabel)} · ${escape(d.source)}`;

const endsLine = (d) => `Sale ends ${endsDate(d)}`;

// "2026-11-30" -> "30 Nov 2026", so no raw ISO date ever reaches the page.
const endsDate = (d) =>
  new Date(`${d.ends}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// One deal as a card in the list.
export function card(d) {
  return `<article class="card">
  <div class="card-top"><span class="off">-${percentOff(d)}%</span>${verdictBadge(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="save">save ${usd(saveAmount(d))}</span></p>
  <p class="note">${escape(d.note)}</p>
  <p class="checked">${checkedLine(d)}</p>
  <p class="actions"><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a>
  <a class="detail-link" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
  <p class="ends">${endsLine(d)}</p>
</article>`;
}

// The filter bar: search box, category chips, store + discount selects, sort.
export function controls(state, stores) {
  const chips = ["All", ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? " active" : ""}" data-category="${escape(c)}">${escape(c)}</button>`,
    )
    .join("");
  const storeOptions = ["All stores", ...stores]
    .map(
      (s) =>
        `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`,
    )
    .join("");
  return `<section class="controls" aria-label="Search and filter deals">
  <label class="search-label">Search deals
    <input type="search" id="search" placeholder="Try “LEGO”, “OLED” or “Dyson”…" value="${escape(state.query)}" autocomplete="off">
  </label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store
      <select id="store">${storeOptions}</select>
    </label>
    <label>Discount at least
      <select id="minoff">
        <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
        <option value="20"${state.minOff === 20 ? " selected" : ""}>20% off</option>
        <option value="30"${state.minOff === 30 ? " selected" : ""}>30% off</option>
        <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off</option>
        <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off</option>
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="best"${state.sort === "best" ? " selected" : ""}>Best deals first</option>
        <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest % off</option>
        <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest $ saving</option>
        <option value="lowprice"${state.sort === "lowprice" ? " selected" : ""}>Lowest price</option>
      </select>
    </label>
  </div>
</section>`;
}

// The list page: hero stats, controls, result count, cards.
export function listPage(shown, total, state, stores) {
  const cards = shown.map(card).join("\n");
  const body = shown.length
    ? `<div class="cards">${cards}</div>`
    : `<p class="empty">No deal matches those filters. <button type="button" id="clear-filters">Clear all filters</button></p>`;
  return `<section class="hero">
  <h1>Black Friday, checked deal by deal.</h1>
  <p class="lede">Every price on this page was read on <strong>${escape(META.checkedLabel)}</strong> at the store named, or in a deals source that names the store. No list price is taken on trust: each card says whether the cut is a new low, a strong deal or a routine sale, and why.</p>
  <p class="stats"><strong>${total} deals</strong> · ${CATEGORIES.length} categories · ${stores.length} stores · ${escape(META.event)}</p>
</section>
${controls(state, stores)}
<p class="count" id="count" aria-live="polite">Showing ${shown.length} of ${total} deals</p>
${body}`;
}

// One deal's own page: the full facts, the verdict explained, the store link.
export function dealPage(d) {
  const history = d.history
    ? `<dt>Price path</dt><dd>${escape(d.history)}</dd>`
    : "";
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="off">-${percentOff(d)}%</span>${verdictBadge(d)}</div>
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="save">you save ${usd(saveAmount(d))}</span></p>
  <p class="verdict-why"><strong>${escape(VERDICT_LABEL[d.verdict])}:</strong> ${escape(VERDICT_HINT[d.verdict])} ${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off (save ${usd(saveAmount(d))})</dd>
    <dt>Checked</dt><dd>${escape(META.checkedLabel)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
    <dt>Sale ends</dt><dd>${endsDate(d)}</dd>
    ${history}
  </dl>
  <p class="actions"><a class="store-link big-link" href="${escape(d.url)}" target="_blank" rel="noopener">Buy it at ${escape(d.store)} ↗</a></p>
  <p class="fineprint">Prices move during Black Friday week. The store's own page is the final price — if it has moved since ${escape(META.checkedLabel)}, the deal above no longer holds.</p>
</article>`;
}

export function missingPage() {
  return `<h1>That deal is not here</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
