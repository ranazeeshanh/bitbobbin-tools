# Bitbobbin motion-graphics-skills: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Animate a fictional three value chart.

## Observed checks

* Five second 1080 by 1350 video with 150 frames
* Full decode and looping frame comparison passed
* HTML playback and reduced motion inspected

## Limits

* Pillow and FFmpeg path tested; other render engines untested

## Source and reproduction

Pinned upstream revision: `229022ebca76972e119e36ada23a1648d51665ab`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
