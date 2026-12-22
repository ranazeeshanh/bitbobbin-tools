# Bitbobbin Expo skills: verification

Reviewed 2026-12-22. Status: **Limited test**.

## Scope

One representative practical task per Skills bundle. Static checks cover all included guides and Python or Bash scripts. These results do not certify every guide, runtime, platform or external service.

Task: Build an Expo Inbox and Completed task app.

## Observed checks

* Typecheck, lint and nine domain tests passed
* Web export completed
* Browser add, blank validation, complete and reopen passed
* Active tab contrast fixed and rechecked
* Desktop and 390 by 844 layouts inspected

## Limits

* Native iOS and Android execution not performed
* Task state intentionally resets on reload
* Generated demo dependency audit records 13 findings; no clean dependency audit claimed

## Source and reproduction

Pinned upstream revision: `759923e0f388dbdab41d014a47fbf87a74bf6621`.

The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.

Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.
