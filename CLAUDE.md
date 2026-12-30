# Yuvalinvest - guide for Claude

A children's page that follows pretend S&P 500 investments. One static `index.html`, no build. Data: Firebase Realtime Database.
Live: https://shaitura.github.io/Yuvalinvest/

**This repository is public, and so is every file in it (this one too).** Never write a child's key or a full personal link
in code, a commit, a PR or a screenshot. The key arrives only from the private link (`?child=`).

## Publishing
- **Merging to `main` publishes** (GitHub Pages, about a minute). Work on a `claude/*` branch, run `node scripts/check-site.mjs`,
  open a PR, and tell Shai in plain Hebrew what changes on screen. **Shai merges, never you.** Never push to `main`.
- `database.rules.json` is NOT published by a merge (the PR check fails on purpose): `firebase deploy --only database` on the computer.
- Undo: revert the PR and merge the revert.
- `update-market-data.yml` commits prices to `data/` twice a day. Do not edit `data/` by hand; start from the latest `main`.

## Page rules
- Several children share the page. `look` picks language, colours and icon (boot script at the top of `index.html`); wording has
  masculine and feminine forms, so change both. A new look also needs its own `manifest-<look>.json` and icon.
- Old saved investments may lack newer fields: give every new field a default wherever it is read.
- Check at 375px wide, right-to-left, before opening the PR. Without a personal link the page shows only the link screen: do not ask
  for a real link in order to test, use made-up data.
- `vendor/` holds the libraries on purpose, so the page does not depend on outside hosts. Do not switch back to a CDN.
