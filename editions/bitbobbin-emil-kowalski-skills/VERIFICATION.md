# Bitbobbin Emil Kowalski skills: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build an accessible settings drawer.

## Observed checks

* DOM simulation checks
* Drawer opens and saves Sepia selection
* Toast appears and saved selection persists on reopen
* Escape closes drawer and returns focus

## Limits

* No complete assistive technology or device matrix

## Source and reproduction

Pinned upstream revision: `82d613b20ae1ef6e8c1951232d8f8edabf784f95`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
