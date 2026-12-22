# Bitbobbin Vector Studio

[Open Vector Studio on Bitbobbin](https://bitbobbin.com/tools/vector-studio/) · [Watch the 12 second example](../../docs/examples/vector-studio.mp4)

Open [badge.json](../../docs/examples/badge.json) as a project. Change the text, then compare with [the SVG](../../docs/examples/badge.svg).

A local browser edition built with SVG.js 3.2.12. Original authors and licence are preserved. This is a focused Bitbobbin application built on the upstream engine, not a rebranding of its entire project.

## Run

Unzip this folder and open `index.html` in a current desktop Chrome, Edge or Firefox. All scripts and fonts are included. No account, API key or installation is needed. Files are processed in your browser.

If your browser restricts local files, run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder, then open http://127.0.0.1:8080.

## Source and licence

Bitbobbin application code: MIT. Original engine: MIT in `vendor/LICENSE.txt`. See `upstream.json` for the exact package version, archive URL and integrity value. Keep all licence and notice files with redistributed copies.

The included source can be edited directly. No background account connection, upload or analytics is used.

## Guides and examples

1. [How to create an SVG badge with editable text](https://bitbobbin.com/tools/create-svg-badge/)

2. [SVG or project JSON for a graphic you need to edit later?](https://bitbobbin.com/tools/svg-or-project-json/)

3. [How to fix hidden text and overlapping shapes in an SVG](https://bitbobbin.com/tools/svg-layer-order/)

![Bitbobbin vector studio example](../../docs/examples/vector-studio.jpg)
