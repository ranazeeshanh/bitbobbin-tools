# Bitbobbin Board

[Open Board on Bitbobbin](https://bitbobbin.com/tools/board/) · [Watch the 12 second example](../../docs/examples/board.mp4)

Open [the two step diagram](../../docs/examples/idea.excalidraw). Save an editable board before sharing a PNG.

A local whiteboard powered by Excalidraw 0.18.1. Draw diagrams, add text and images, save an editable board, export PNG, and resume a draft in the same browser.

## Run

Unzip this complete folder, open a terminal in it, and run:

```sh
python3 -m http.server 4335 --bind 127.0.0.1
```

Open http://127.0.0.1:4335. Use a local web server because this app uses JavaScript modules. You do not need npm, an account or an API key to run the included build.

Save a board file to retain your work outside browser storage. Private browsing or clearing browser data removes the local draft. Imported boards are limited to 15 MB. Large drawings may exceed browser memory or storage.

## Rebuild

Use Node.js, run `npm ci --ignore-scripts`, then `npm run build`. Package versions are pinned by package-lock.json. Source is in src/. Engine and dependency notices are included with the build.

## Licence

Bitbobbin application code uses MIT. Excalidraw and dependencies retain their own notices and licences. Font licences are separate. See NOTICE.txt and THIRD_PARTY_NOTICES.json. Bitbobbin adds the application shell, local file controls and draft storage; the drawing engine remains credited to its authors.

The build is a single browser script and also runs in the Bitbobbin Mac desktop shell. The local HTTP command is useful for browser preview. Excalidraw 0.18.1 and its dependency notices are retained under licenses/ and THIRD_PARTY_NOTICES.json.

## Guides and examples

1. [How to draw a flowchart online without a login](https://bitbobbin.com/tools/online-whiteboard-no-login/)

2. [How to export an Excalidraw board as PNG](https://bitbobbin.com/tools/excalidraw-to-png/)

3. [How to save a whiteboard and reopen it on another device](https://bitbobbin.com/tools/save-and-reopen-whiteboard/)

![Bitbobbin board example](../../docs/examples/board.jpg)
