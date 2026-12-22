# Bitbobbin Ghost Editor: verification

Reviewed 2026-12-22. Status: **Runtime blocked**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Render a short vertical scene.

## Observed checks

* Preparation, build and standalone lint pass
* Separate FFmpeg alternative passes full decode and original AV validator
* All 395 upstream files remain unchanged

## Limits

* HyperFrames encounters restricted priority and uptime APIs
* Browser snapshot launch is blocked
* Native rendering did not complete; alternative video does not verify it

## Source and reproduction

Pinned upstream revision: `daff16f62155f4d21877700dcc69c5b0bfb5a48f`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
