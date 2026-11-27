# Deal Patrol — Black Friday deals, checked 27 Nov 2026

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/elpablo61/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![entries](https://make.fun/badge/black-friday-deal-finder-01/elpablo61/makefun-black-friday-deal-finder/entries.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/elpablo61/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A Black Friday + Cyber Monday deal finder. **49 real deals** across 12 categories and 6 stores (Amazon, Best Buy, Walmart, Target, Google Store, Kate Spade Outlet), each with its product, store, store link, sale price, usual price, discount, the date the sale ends, and when + where its price was checked.

Every price was found and checked by the builder on **27 November 2026** at the store named, or in a deals source that names the store — the source is printed on every card. Each deal carries an honest verdict: **New low** (the lowest price the source has tracked), **Strong deal** (a genuine cut of 25% or more), or **Routine sale** (a real cut, but small or one the store runs often).

## What it does

- Search across product, store, category and the evidence note
- Filters by category (12 chips), store, and minimum discount (20/30/40/50%+)
- Sort: best deals first (verdict, then discount), biggest % off, biggest $ saving, lowest price
- A page per deal (`#/deal/<id>`) with the full facts, the verdict explained, and the price path where one was tracked (AirPods Pro 3: $179 → $169.99 → $149)
- Works on desktop and phone, from static files, with no network request

## Run it

```sh
node serve.ts        # app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, unchanged from the kit).

## Layout

- `app/index.html` — page shell
- `app/data.js` — the 49 checked deals + categories
- `app/views.js` — list cards, filter controls, deal page HTML
- `app/main.js` — routing, search, filters, sorting
- `app/style.css` — the whole look
- `main.ts` — the hand-in program
- `serve.ts` — local static server for development
- `screenshots/` — 4 renders of the site itself (desktop list, deal page, filtered view, phone)

## License

MIT — see [LICENSE](LICENSE).
