# Bitbobbin Document Sorter 0.2.0

[Open Document Sorter on Bitbobbin](https://bitbobbin.com/tools/document-sorter/) · [Watch the 12 second example](../../docs/examples/document-sorter.mp4)

Check the total on sample invoice BB-510 and compare your export with [register.csv](../../docs/examples/register.csv).

Read invoices, quotes and credit notes in your browser. Add PDFs, PNG/JPG/WebP images or UTF-8 text files. The app suggests a type, reference, supplier, document date, currency and total. Check the original and confirm each document before exporting a CSV or JSON register. Original files are never changed.

## Start

Use the hosted app on the Bitbobbin tools site. No account or API key is required.

For the downloadable edition, extract the whole ZIP. Install Node.js 18 or newer from its official site if needed. Run `node start.mjs` in the extracted folder, or use `Start.command` on macOS and `Start-Windows.cmd` on Windows. Open `http://127.0.0.1:4332` in a current browser. The server listens only on this computer. Stop it with Control+C. You can choose another port with `BITBOBBIN_SORTER_PORT`.

All reader assets are bundled, so the local server works without internet access. Directly opening `index.html` supports pasted text, but PDF and image readers require the local server. This is a browser application with a local launcher, not a signed desktop installer. The Windows launcher and other operating systems have not been run in this release's test environment.

## Workflow

1. Choose documents or try the four fictional sample files.
2. Select a document in the queue. PDF text is read directly. Pages with little text and all images use local English OCR.
3. Check each field against the original. Correct any mistakes. Leave uncertain fields empty.
4. Tick the review checkbox and confirm the document. Editing a confirmed document removes it from exports until it is confirmed again.
5. Export the checked register as CSV or JSON before closing the tab.

Clearing the queue preserves the checked register. Clearing the register removes its records and requires confirmation again. Your documents and register live only in tab memory. Reloading or closing clears them. Reader files are fetched from this app's own origin; documents are not uploaded. No external OCR or AI service, analytics, document storage or accounting connection is used.

## Limits

A queue holds 20 files, at most 10 MB each and 50 MB together. PDFs may contain up to 20 pages. Text extraction allows 100,000 characters per file; pasted text allows 20,000. Images may contain up to 20 million pixels. A register holds 200 confirmed records.

Clear, upright English print works best. OCR can misread characters, and complex layouts, handwriting or mixed scanned/text pages may need manual correction. Password protected, damaged or unreadable PDFs are rejected. Unsupported formats need conversion outside this app. Blank PDF pages cause an error rather than being silently skipped.

The original classifier uses 15 fictional examples. Explicit document titles take precedence. Fields need supported labels, such as `Supplier:`, `Invoice no:`, `Date:` and `Total:`. Ambiguous dates and conflicting values stay empty. Totals support PKR, GBP, USD and EUR, decimal points and standard comma groups. Bare `$` and `Rs` remain unconfirmed because they do not identify a currency reliably. There is no currency conversion or accounting accuracy verification.

CSV cells that could start spreadsheet formulas receive a leading apostrophe. JSON keeps the original reviewed field values. Both formats export only confirmed records, without the full extracted text or original files.

## Source and checks

`src/model.ts` is the original Bitbobbin classifier; `model.js` is its standalone build. `document-core.js` handles field extraction and review validation. `readers.js` loads the bundled PDF.js and Tesseract readers. `vendor/dependencies.json`, licence files and `SHA256SUMS.txt` record the dependencies.

Run `node --test tests/*.test.cjs` with Node.js 22 or newer. For real browser reader tests, start the server and visit `/tests/browser.html`. Its fixtures are fictional, including intentionally damaged and oversized page count PDFs. The report on the Bitbobbin tools site distinguishes browser checks, automated checks and unverified platforms.

Application code uses MIT. Bundled reader components use Apache-2.0 and accompanying permissive notices; Hanken Grotesk uses SIL OFL. See `NOTICE`, `vendor/licenses/`, PDF font/WASM notices and `brand/Hanken-OFL.txt`. Bitbobbin brand artwork is reserved and does not grant endorsement or impersonation rights.

## Guides and examples

1. [How to turn a PDF invoice into a CSV register](https://bitbobbin.com/tools/pdf-invoice-to-csv/)

2. [How to read a scanned invoice with free OCR](https://bitbobbin.com/tools/scanned-invoice-ocr/)

3. [How to review an invoice with two different totals](https://bitbobbin.com/tools/conflicting-invoice-totals/)

![Bitbobbin document sorter example](../../docs/examples/document-sorter.jpg)
