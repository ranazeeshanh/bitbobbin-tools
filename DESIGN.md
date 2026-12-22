# Bitbobbin tool marketplace

The visual direction is a bold creative marketplace in Bitbobbin purple and yellow. The main brand colours are deep purple #32164e, violet #7945bc and yellow #fff064. White and pale lavender support the interface. Hanken is the local typeface.

The page begins with a white brand header and a single purple hero. An illustrated vector canvas connects the headline to the tools. Edition, category, search and saved views use a compact hero to keep tools closer to the top. A category rail sits beside the desktop grid. On mobile, categories scroll horizontally and cards stack in one column.

Cards have clear hierarchy: visual, category and type, title, description, direct download and browser launch, then details. Bitbobbin titles omit the repeated brand prefix on cards but retain the full name in details. Original publishers are credited in details and included downloads. Runtime limitations remain visible on Skills cards.

All 28 released editions now have individually assigned sculpted artwork in the Bitbobbin palette, including a distinct illustration for every Skills bundle. Four optimized WebP sheets supply 28 different tiles, mapped by edition ID in `dist/edition-art.mjs`. Cards use square frames and contain the complete image. Original project images also use contain. Hover never zooms an image. Save controls and edition branding sit outside previews so they do not cover the artwork. Detail images scale down to fit narrow screens.

The artwork is illustrative and is identified as such in the detail view. It is not an application screenshot. Image provenance is recorded in `dist/assets/EDITION_ART_CREDITS.json`. The earlier flat SVG illustrations and their generator are preserved as legacy source assets. The current card finish is defined in `dist/cards.css`, with larger type, violet actions, soft borders and consistent spacing.

The complete catalogue, search, category and licence filters, sorting, saved lists, CSV export and direct downloads remain available. Motion is limited to small hover changes and respects reduced motion. Native dialog navigation, keyboard focus and readable contrast remain part of the design.

## Verification on 22 December 2026

Desktop and 390 pixel mobile layouts were inspected in Chrome. Search, category filtering, name sorting, saving, removing saved tools, empty states, detail dialogs and browser app launch worked. A Vector Studio ZIP downloaded through the card flow and matched its release checksum. Mobile had no horizontal page overflow. No browser errors or warnings appeared during the checks. All 28 SVG assets parsed successfully. Eleven existing catalogue and edition checks passed.

Installer work is paused while the user reviews this design. Wassi Slack work remains paused until the user approves this work.


## Premium card verification on 22 December 2026

All 28 rendered edition cards showed 28 distinct artwork mappings. Full image framing was checked on desktop, 390 pixel mobile and 320 pixel narrow layouts. Both edition and original publisher detail previews use contain. Hover zoom is disabled. Saving and removing a card, opening a detail panel, searching and showing all editions worked. No browser errors or warnings appeared. Eleven catalogue and edition checks passed. This design update does not change tool runtime release status.
