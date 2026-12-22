# Bitbobbin Video Editing Skills: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Edit a titled four second clip and GIF.

## Observed checks

* 17 output checks passed
* Video probe and full decode passed
* Title and fades visually reviewed

## Limits

* Installed FFmpeg lacks drawtext; title graphic created with AppKit

## Source and reproduction

Pinned upstream revision: `b88cb5ce08337ab55c66c67674100b8de29cf232`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
