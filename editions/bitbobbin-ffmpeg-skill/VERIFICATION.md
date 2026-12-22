# Bitbobbin FFmpeg Workflow: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Generate a clip, GIF and still from a synthetic video.

## Observed checks

* Actual FFmpeg commands completed
* Clip duration and dimensions verified with ffprobe
* All video output fully decoded
* Source checksum preserved

## Limits

* Synthetic local media only; no remote or codec matrix

## Source and reproduction

Pinned upstream revision: `6e452fe4f3f1d15787a02c061e4a7736bf1fa2b6`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
