# Bitbobbin SwiftUI Agent Skill: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build a native Mac focus timer.

## Observed checks

* Strict Swift 6 compilation and 16 model tests passed
* Native app launch, five minute preset, countdown, pause and reset inspected
* Ad hoc signature verified

## Limits

* Used installed macOS 26.5 SDK after 27.3 SDK macro plugin error
* Apple silicon Mac only; no iOS execution
* No notarization, VoiceOver, real sleep cycle or complete accessibility review

## Source and reproduction

Pinned upstream revision: `f2920b63995263f57b3e198674e89a602efba6d2`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
