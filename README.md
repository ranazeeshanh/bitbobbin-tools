# Bitbobbin Tools

[Browse Bitbobbin Tools](https://bitbobbin.com/tools/) for free browser apps, project files and source downloads.

[Read all 15 guides](https://bitbobbin.com/tools/guides/) · [Watch the one minute walkthrough](https://youtu.be/iBom6hoF6T0)

[![Reviewing sample invoice BB 510 in Bitbobbin Document Sorter](docs/examples/document-sorter.jpg)](https://bitbobbin.com/tools/pdf-invoice-to-csv/)

## Invoice review tools

[Check for duplicate invoices](https://bitbobbin.com/tools/duplicate-invoice-checker/) with [eight example records](docs/invoices/sample-register.csv), or use the [blank register](https://bitbobbin.com/tools/invoice-register-template/) to prepare a CSV. [Estimate the cost of review](https://bitbobbin.com/tools/invoice-processing-cost-calculator/) with your own numbers.

[Repeat our 32 OCR tests](https://bitbobbin.com/tools/invoice-ocr-benchmark/) and inspect the [raw results and offline tools](docs/invoices/). The smallest images produced four wrong references. The sample is synthetic and the method is public.

## Five examples to try

1. [Document Sorter](https://bitbobbin.com/tools/document-sorter/)  Check the total on sample invoice BB-510 and compare your export with [register.csv](docs/examples/register.csv).

2. [Vector Studio](https://bitbobbin.com/tools/vector-studio/)  Open [badge.json](docs/examples/badge.json) as a project. Change the text, then compare with [the SVG](docs/examples/badge.svg).

3. [Lottie Player](https://bitbobbin.com/tools/lottie-player/)  Load the included animation, pause it at frame 30 and compare with [the still frame](docs/examples/frame30.svg).

4. [Motion Studio](https://bitbobbin.com/tools/motion-studio/)  Import the [slide preset](docs/examples/slide.json) and compare the [CSS export](docs/examples/slide.css).

5. [Board](https://bitbobbin.com/tools/board/)  Open [the two step diagram](docs/examples/idea.excalidraw). Save an editable board before sharing a PNG.

The examples use fictional data. Each app runs in your browser. The hosted guides and download pages have optional analytics. The apps themselves have none.

Run `node --test tests/guide-examples.test.mjs` from this repository to compare the samples with the extraction rules, shapes, animation settings and board structure. These checks cover the sample files. They do not establish an accuracy rate for other documents.

## Run locally

```sh
python3 -m http.server 4333 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4333. No npm installation or framework build is required. The directory source ZIP contains the catalogue website. Edition ZIPs are separate downloads. Clone the full GitHub repository and run `python3 scripts/package-releases.py` to regenerate every download from source.

## Update the catalogue

Edit `catalog.txt`, then run `python3 scripts/build-catalog.py`. Entries use four fields separated by a vertical bar: name, description, official URL, licence label, with category lines beginning with `@`. The current script uses the documented four sample test results.

Search, category and licence filters, test status, sorting, tool details, local saved lists and CSV export run in the browser. Entries without a confirmed source have no download button. No private messages or user account data are included.

Run `node --test tests/core.test.mjs` for the catalogue and search checks.

## Open source and attribution

Original directory code is MIT licensed. Bitbobbin brand artwork is reserved. The font retains the SIL Open Font License. See `LICENSE`, `dist/NOTICE.txt` and `dist/assets/Hanken-OFL.txt`.

Third party tools retain their original authors and licences. The directory is not a licence grant for those tools. Separate forks must preserve required notices and identify their upstream. No third party native installer is redistributed here. Browser editions include licensed JavaScript libraries and fonts.

Hosting configuration is in `.openai/hosting.json`. Site identity is excluded from the downloadable source archives. Site credentials are never stored in the repository.

## Bitbobbin editions

There are 28 edition packages in `editions/manifest.json`: seven tools and 21 Skills bundles. Five browser apps run locally by opening their `index.html`, with no CDN or account. UI Review requires Node.js. Video Compressor requires Python and a separately installed FFmpeg. Skills bundles contain guidance and source resources; external runtimes are separate.

Every edition has a README, licence, credits and source provenance. The full repository contains all edition source. See `RELEASE_NOTES.md` for checks and scope. Detailed Skills results are in `qa/skills/results.json` and the site’s `verification.html`. The remaining tool build queue is in `qa/tools/build-status.json`. `dist/licence-audit.json` distinguishes reviewed source licences from actual releases.

```sh
node --test tests/core.test.mjs tests/editions.test.cjs editions/bitbobbin-ui-review/test/*.test.mjs
python3 -m unittest discover -s tests -p 'test_compressor.py'
python3 scripts/package-releases.py
python3 -m unittest discover -s tests -p 'test_packages.py'
```

The Skill snapshot builder accepts `--sources` pointing to a previously verified snapshot directory with `manifest.json`. Normal users do not need to rerun it: the pinned source is included in the full repository and individual edition ZIPs.

## Contributing

Open an issue or pull request with a clear source link, a plain description, and licence evidence. Keep unknown entries labelled as unconfirmed. Do not add private messages, credentials, invented test results or redistributed installers. Run the directory and edition tests before submitting changes.

Public repository: https://github.com/ranazeeshanh/bitbobbin-tools

Tool edition: https://github.com/ranazeeshanh/bitbobbin-ui-review

## Visual catalogue

Every entry has a cover. `dist/visuals.json` maps 121 entries to locally hosted project imagery. Other entries use original illustrative category artwork. The 53 available publisher icons are used where present. Original page and asset URLs are recorded in `dist/assets/IMAGE_CREDITS.json`. Third party visuals are not covered by the directory MIT licence.

The top section contains released Bitbobbin editions and direct source downloads. Collection cards explicitly label external links as Original project and show whether a Bitbobbin edition exists.

## Marketplace layout

Version 0.3.0 uses Bitbobbin purple and yellow throughout a bold marketplace design. It puts the catalogue on the first desktop screen, with sidebar categories, a compact Bitbobbin download banner and product previews. Cards open details inside the library. Publisher links and licence notes remain available in each detail view. Category artwork is illustrative, not a screenshot of the named product.

## Document Sorter

Document Sorter 0.2 reads batches of PDFs, scans and text using bundled local PDF.js and English OCR. Review the supplier, date, reference and total before adding each document to a temporary register. Export CSV or JSON. For local use, run `node editions/bitbobbin-document-sorter/start.mjs`. Run automated checks with `node --test editions/bitbobbin-document-sorter/tests/*.test.cjs`. Read the edition README for limits and licence credits.
