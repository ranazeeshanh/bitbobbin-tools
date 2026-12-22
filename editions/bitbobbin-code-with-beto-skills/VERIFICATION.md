# Bitbobbin Code with Beto skills: verification

Reviewed 2026-12-22. Status: **Limited test**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build an Expo onboarding and preferences demo.

## Observed checks

* TypeScript checks and 11 state and contrast tests passed
* Expo web export and local HTTP response passed
* Three pages, Dark selection, display name and final summary checked in Chrome
* Reload preserves name, theme and completed setup
* Desktop and 390 by 844 layouts inspected
* Theme radio checked state fixed and confirmed in accessibility tree

## Limits

* Native iOS and Android builds not executed; full Xcode and Android SDK packages unavailable
* Browser local storage only, no native storage or assistive technology device test

## Source and reproduction

Pinned upstream revision: `246e0c74d8e5752987cf84f3f54b7c92a40f2218`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
