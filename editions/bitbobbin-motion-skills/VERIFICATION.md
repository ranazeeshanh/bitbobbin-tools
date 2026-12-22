# Bitbobbin motion-skills: verification

Reviewed 2026-12-22. Status: **Limited test**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Create a five second Bitbobbin title animation.

## Observed checks

* Remotion bundle builds
* Same React SVG scene rendered through Sharp and FFmpeg
* 150 frames at 1280 by 720 fully decoded
* HTML playback and reduced motion inspected

## Limits

* Native Remotion Chrome render is blocked
* Alternative renderer output is not a native Remotion pass

## Source and reproduction

Pinned upstream revision: `eaa73411fc299ef205c89ada88f0d74f018378d1`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
