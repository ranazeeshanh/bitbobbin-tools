# Bitbobbin Android skills: verification

Reviewed 2026-12-22. Status: **Limited test**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build a Jetpack Compose checklist with state tests.

## Observed checks

* Gradle wrapper runs all 11 Kotlin state tests successfully
* Core line coverage 36 of 36 and branch coverage 50 of 60
* Static manifest, semantics source and contrast checks pass
* Upstream guides unchanged

## Limits

* No Android SDK packages installed; no APK produced
* Android build, lint, three authored Compose UI tests and previews not executed
* No SDK terms accepted

## Source and reproduction

Pinned upstream revision: `8e780adf75c24cefcd8d0f239c4b9cd0a4227724`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
