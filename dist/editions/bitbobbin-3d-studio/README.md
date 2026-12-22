# Bitbobbin 3D Studio

A local browser edition built with Three.js 0.188.0. Original authors and licence are preserved. This is a focused Bitbobbin application built on the upstream engine, not a rebranding of its entire project.

## Run

Unzip this folder and open `index.html` in a current desktop Chrome, Edge or Firefox. All scripts and fonts are included. No account, API key or installation is needed. Files are processed in your browser.

If your browser restricts local files, run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder, then open http://127.0.0.1:8080.

## Source and licence

Bitbobbin application code: MIT. Original engine: MIT in `vendor/LICENSE.txt`. See `upstream.json` for the exact package version, archive URL and integrity value. Keep all licence and notice files with redistributed copies.

The included source can be edited directly. No background account connection, upload or analytics is used.

## Rebuild the included browser bundle

Install the pinned build tool with `npm install --ignore-scripts`, then run `npm run build`. The distributed `app.js` is already built and runs without npm. Source modules and engine licence are included.
