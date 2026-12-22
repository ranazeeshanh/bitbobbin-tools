# Bitbobbin UI Review

A local source review tool with readable Bitbobbin HTML reports. This is an independent derivative of the Unslop Anything 4.0.0 detector by Erkam Yaman. The original detector and its MIT licence are preserved in `upstream/`.

## Quick start

Requires Node.js 18 or newer. No packages, account or API key are needed.

```sh
node bin/review.mjs /path/to/your/source --platform web
node bin/review.mjs /path/to/your/source --html review.html
node bin/review.mjs /path/to/your/source --json
node --test test/*.test.mjs
```

The scanner reads your source without running or modifying it. Choose individual files or source folders, not build output. HTML reports refuse to overwrite an existing file. Open the generated report in a browser.

Exit codes: 0 means no findings, 2 means findings, and 1 means an error or an incomplete scan. A clean result does not establish usability, accessibility, security or performance. Confirm each finding in context. Reports include file paths and source snippets, so inspect them before sharing.

## What Bitbobbin adds

A branded CLI, portable HTML reports, explicit overwrite protection, a small agent skill, and tests covering clean input, known findings, incomplete scans and report escaping. This release uses the upstream detector unchanged. It is a detector edition, not a fork of the complete upstream Rust app or installer.

The HTML report needs no CDN, tracking service or hosted account. Its only external reference is a credit link to the original project.

## Agent skill

Copy `skills/bitbobbin-ui-review` into your agent's project skill folder and set the tool path in its instructions. This archive does not install a personal skill automatically.

## Licence and credits

MIT. Keep `LICENSE`, `NOTICE` and `upstream/LICENSE` with redistributed copies. Original detector by [Erkam Yaman](https://github.com/erkamyaman/unslop-anything). Bitbobbin additions are credited separately. Neither original authorship nor endorsement is claimed.
