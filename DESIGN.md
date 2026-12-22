# Bitbobbin tool marketplace

The visual direction is a bold creative marketplace in Bitbobbin purple and yellow. The main brand colours are deep purple #32164e, violet #7945bc and yellow #fff064. White and pale lavender support the interface. Hanken is the local typeface.

The page begins with a white brand header and a single purple hero. An illustrated vector canvas connects the headline to the tools. Edition, category, search and saved views use a compact hero to keep tools closer to the top. A category rail sits beside the desktop grid. On mobile, categories scroll horizontally and cards stack in one column.

Cards have clear hierarchy: visual, category and type, title, description, direct download and browser launch, then details. Bitbobbin titles omit the repeated brand prefix on cards but retain the full name in details. Original publishers are credited in details and included downloads. Runtime limitations remain visible on Skills cards.

All 28 released editions use Bitbobbin SVG illustrations. These are labelled as artwork, not screenshots. The seven tool illustrations relate to the functions of their respective tools. Skills bundles use a shared document motif. Other catalogue entries retain publisher previews or labelled category artwork. Rebuild edition artwork with `python3 scripts/build-edition-art.py`.

The complete catalogue, search, category and licence filters, sorting, saved lists, CSV export and direct downloads remain available. Motion is limited to small hover changes and respects reduced motion. Native dialog navigation, keyboard focus and readable contrast remain part of the design.

## Verification on 22 December 2026

Desktop and 390 pixel mobile layouts were inspected in Chrome. Search, category filtering, name sorting, saving, removing saved tools, empty states, detail dialogs and browser app launch worked. A Vector Studio ZIP downloaded through the card flow and matched its release checksum. Mobile had no horizontal page overflow. No browser errors or warnings appeared during the checks. All 28 SVG assets parsed successfully. Eleven existing catalogue and edition checks passed.

Installer work is paused while the user reviews this design. Wassi Slack work remains paused until the user approves this work.
