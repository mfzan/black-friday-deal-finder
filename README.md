# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mfzan/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mfzan/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Verdict Friday — 37 real Black Friday 2026 deals from Amazon, Best Buy, Target, Walmart and Disney+, each checked on 27 Nov 2026 and given an honest verdict: REAL DEAL, SOLID, FAIR or MEH. Search and filter by category, store and discount, sort by verdict or saving, compare the same product across two stores, and check the Trap Wall for "deals" that are not deals.

## Run it

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 — the site is plain static files with no build step and no network requests: every deal is data in `app/deals.js`. Filters can be shared as a link, for example `index.html?min=50&sort=pct` shows only deals at 50% off or more, biggest discount first.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mfzan&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
