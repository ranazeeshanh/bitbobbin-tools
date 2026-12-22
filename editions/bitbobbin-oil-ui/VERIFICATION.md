# Bitbobbin Oil UI: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build a local pottery workshop booking demo.

## Observed checks

* 13 logic checks
* Missing date validation
* Two Glazing guests total PKR 9000
* Local confirmation and desktop layout inspected

## Limits

* No real booking or payment connection

## Source and reproduction

Pinned upstream revision: `456e6cf29db8a19c5d709aaedd8f11e5b03448c0`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
