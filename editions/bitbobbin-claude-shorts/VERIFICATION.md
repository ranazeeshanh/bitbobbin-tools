# Bitbobbin Shorts Skills: verification

Reviewed 2026-12-22. Status: **Runtime blocked**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Create a six second vertical short with captions.

## Observed checks

* Task local preflight adapter works
* Remotion bundle builds
* Separate FFmpeg alternative produces a decoded 360 by 640 video

## Limits

* Original MediaPipe API incompatible with latest package
* Compatible MediaPipe build hits blocked OpenGL context
* Remotion Chrome launch denied by this environment
* Bundled validation uses paste options incompatible with macOS BSD paste
* Alternative video is not a pass for the native Shorts pipeline

## Source and reproduction

Pinned upstream revision: `a369fad9d84287edbb8fa3ab515f268e770f683b`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
