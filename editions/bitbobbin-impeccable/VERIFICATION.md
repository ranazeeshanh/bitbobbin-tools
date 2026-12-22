# Bitbobbin Impeccable: verification

Reviewed 2026-12-22. Status: **Limited test**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build a fictional independent bookshop page.

## Observed checks

* HTML, filter logic and source contrast checks
* Poetry filter shows one matching book in Chrome
* Documented direct reading fallback used
* Desktop and 390 by 844 layouts visually inspected

## Limits

* Native engine probe exited 127; engine workflow did not run
* Documented direct reading fallback only; no native engine sidecar or complete accessibility review

## Source and reproduction

Pinned upstream revision: `863e10a921be9122f24ed11539c09cc093e3e1b6`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
