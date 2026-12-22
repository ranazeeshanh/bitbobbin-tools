# Bitbobbin Motion Studio

[Open Motion Studio on Bitbobbin](https://bitbobbin.com/tools/motion-studio/) · [Watch the 12 second example](../../docs/examples/motion-studio.mp4)

Import the [slide preset](../../docs/examples/slide.json) and compare the [CSS export](../../docs/examples/slide.css).

A local browser edition built with Anime.js 5.1.0. Original authors and licence are preserved. This is a focused Bitbobbin application built on the upstream engine, not a rebranding of its entire project.

## Run

Unzip this folder and open `index.html` in a current desktop Chrome, Edge or Firefox. All scripts and fonts are included. No account, API key or installation is needed. Files are processed in your browser.

If your browser restricts local files, run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder, then open http://127.0.0.1:8080.

## Source and licence

Bitbobbin application code: MIT. Original engine: MIT in `vendor/LICENSE.txt`. See `upstream.json` for the exact package version, archive URL and integrity value. Keep all licence and notice files with redistributed copies.

The included source can be edited directly. No background account connection, upload or analytics is used.

## Guides and examples

1. [How to generate CSS keyframes for a sliding label](https://bitbobbin.com/tools/generate-css-keyframes/)

2. [CSS or Anime.js for the same animation?](https://bitbobbin.com/tools/css-vs-animejs-easing/)

3. [How to test reduced motion in exported CSS](https://bitbobbin.com/tools/reduced-motion-css/)

![Bitbobbin motion studio example](../../docs/examples/motion-studio.jpg)
