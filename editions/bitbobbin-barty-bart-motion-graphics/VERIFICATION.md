# Bitbobbin Barty-Bart motion graphics: verification

Reviewed 2026-12-22. Status: **Limited test**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Create a five second animated process explainer.

## Observed checks

* Native Pillow and FFmpeg render fully decoded
* 150 frames, H264 video and stereo AAC audio verified
* Contact sheet overlap fixed
* HTML playback and timeline end inspected
* All 158 upstream files unchanged

## Limits

* Original browser render pipeline was not executed
* Successful alternative render does not verify original pipeline

## Source and reproduction

Pinned upstream revision: `3d83d987d658601d8a1269eb691622bdcd427335`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
