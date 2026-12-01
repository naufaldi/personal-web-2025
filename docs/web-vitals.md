# Production Web Vitals runbook

Measure real users on `https://naufaldi.com`. Record the 75th percentile (p75) separately for each metric. The [good thresholds](https://web.dev/articles/vitals) are LCP ≤ 2,500 ms, CLS ≤ 0.10, and INP ≤ 200 ms. Preview runs help diagnose problems, but do not replace field data.

## Coverage as of 2026-12-01

[CrUX Vis](https://cruxvis.withgoogle.com/#/?view=cwvsummary&url=https%3A%2F%2Fnaufaldi.com%2F&identifier=origin&device=PHONE&periodStart=0&periodEnd=-1&display=p75s) showed no current p75 for the latest published collection window, **2026-11-01 through 2026-11-28**. It does not expose metric sample counts.

| Scope | Device | LCP | CLS | INP |
| --- | --- | --- | --- | --- |
| Origin (`https://naufaldi.com`) | Phone, desktop checked separately | Unavailable | Unavailable | Unavailable |
| Homepage URL (`/`) | Phone, desktop checked separately | Unavailable | Unavailable | Unavailable |
| Writing index (`/blogs`) | All devices | Unavailable | Unavailable | Unavailable |
| Example article (`/blogs/compiler-vs-transpiler`) | All devices | Unavailable | Unavailable | Unavailable |

CrUX Vis did report older **origin-wide** p75s for 2026-09-20 through 2026-10-17: phone LCP 1,200 ms, CLS 0.00, INP 48 ms; desktop LCP 1,120 ms, CLS 0.11, INP 36 ms. Those are historical readings, not a current baseline or evidence about any one route.

The unauthenticated PageSpeed Insights API request returned HTTP 429. That is a quota failure, not a traffic measurement. The audit observed a Cloudflare analytics beacon, but dashboard access was unavailable for this check. The beacon alone does not prove metric coverage. The current production p75 remains unverified for all three metrics.

## Refresh the field baseline

1. In Cloudflare, open **Web Analytics → naufaldi.com → Core Web Vitals**. Select the production host and the last 28 complete days; record the exact start/end dates and time zone. Use the [path and device filters](https://developers.cloudflare.com/web-analytics/data-metrics/dimensions). Record mobile and desktop separately for Home (`/`), Writing index (`/blogs`), and articles (`/blogs/*`). If the dashboard cannot aggregate the article group, record exact representative URLs instead. Do not average p75s across URLs or devices.
2. Record each p75 from a cohort-wide view or export where available. [Cloudflare's per-element Debug View](https://developers.cloudflare.com/web-analytics/data-metrics/core-web-vitals/#debug-view) helps find a cause; an element's p75 is not the page or cohort p75. Record metric sample counts if the source exposes them, otherwise `not exposed`. A total pageview count is not the sample count for INP; views without eligible interactions do not contribute an INP value. Note any [Cloudflare sampling](https://developers.cloudflare.com/web-analytics/faq/#is-the-data-sampled).
3. Cross-check with [CrUX Vis](https://cruxvis.withgoogle.com/) or the [CrUX API](https://developer.chrome.com/docs/crux/api) if a key is already available. Use the same device class and latest reported 28-day window. Check URL and origin as separate scopes. In PageSpeed Insights, check whether the field card says **This URL** or **Origin**. An unavailable URL can have a usable origin fallback, but the fallback cannot establish that URL's p75.
4. Save one row per source, scope, and device. Use `not accessible`, `insufficient data`, or `not exposed` as applicable rather than filling gaps with zero. Before judging a release, confirm the intended revision is live and record whether the field window spans the release. CrUX windows overlap; the first window wholly after a release is the cleanest comparison.

| Source and evidence link | UTC window | Host / revision | Scope | Device | LCP p75 (ms) / n | CLS p75 / n | INP p75 (ms) / n | Coverage notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cloudflare Web Analytics or CrUX | Start → end | `naufaldi.com` / revision | Origin, route group, or exact URL | Phone/mobile or desktop | Value / count | Value / count | Value / count | Sampling, missing metrics, or mixed revisions |

If neither source covers the needed cohorts, confirm the gap with the site owner. A possible follow-up, **only with separate approval**, is a small sample of page loads for those route groups. Capture the metric name and value, coarse device and route groups, and a UTC day bucket. Exclude full URLs, queries, identifiers, cookies, and interaction targets. Start with a fixed sampling rate and a 28-day window, retain aggregate counts per metric, and mark low-volume cohorts provisional rather than reporting a stable p75. No new collector or analytics setting is needed to follow this runbook.

## Run the lab check separately

Build the revision under test with `bun run build`. In another terminal run `bun run preview --host 127.0.0.1 --port 4341`. Use the same Chromium version, viewport, DPR, network/CPU settings and isolated host load for both revisions. For an unthrottled narrow comparison, use a fresh session for each navigation:

```bash
mkdir -p .amp/in/orb-backup/vitals
for run in 1 2 3; do
  for route in / /blogs /blogs/compiler-vs-transpiler; do
    name=${route##*/}
    name=${name:-home}
    session="vitals-$run-${name:0:6}"
    agent-browser --session "$session" open about:blank
    agent-browser --session "$session" set viewport 390 844 2
    agent-browser --session "$session" vitals "http://127.0.0.1:4341$route" --json \
      > ".amp/in/orb-backup/vitals/$name-$run.json"
    agent-browser --session "$session" close
  done
done
```

Use a separate output folder or rename it before repeating for desktop (1440 × 900, DPR 2) or another revision. Record each run's LCP and CLS, then compare their median and range. For LCP, note the element and check the resource's transfer size in the DevTools Network panel; the `vitals` output's LCP `size` is the element size, not bytes. For CLS, inspect the shift sources in a DevTools Performance trace. Use a real click, tap, or key interaction to diagnose input delay. A navigation-only run cannot establish INP, and Lighthouse Total Blocking Time is not INP.
