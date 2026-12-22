# Bitbobbin ASO skills: verification

Reviewed 2026-12-22. Status: **Sample passed**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Prepare fictional app store metadata and a screenshot experiment.

## Observed checks

* 50 metadata and scope checks passed
* Official Apple and Google documentation reviewed
* Keywords measured in both characters and UTF8 bytes
* Unsupported demand and ranking claims excluded
* All 58 upstream files unchanged

## Limits

* No live App Store or Play Console action
* Source guide contains outdated platform details; read compatibility notes

## Source and reproduction

Pinned upstream revision: `ed3ede48e242866a85b9bb88c5bcdb1771cbc655`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
