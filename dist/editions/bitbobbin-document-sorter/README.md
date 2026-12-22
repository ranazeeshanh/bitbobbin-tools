# Bitbobbin Document Sorter

Open `index.html` in a modern browser. No installation, account, API key or internet connection is needed. The same app is available on the Bitbobbin tools site.

Choose an example, paste up to 4,000 characters or open a UTF-8 `.txt` file. Sort the text, review the suggested type and extracted fields, then confirm the filing type. Export your confirmed register as CSV or JSON. Original files are never moved or changed.

The classifier compares English text with 15 examples written by Bitbobbin. It suggests Invoice, Quote or Credit note. Weak and conflicting matches require a human choice. Conflicting references or totals remain unconfirmed. Suggestions are not accounting advice or verified records.

This is a small local text tool. It does not read PDFs, images or spreadsheets, perform OCR, call an AI service, or connect to accounting software. Reference fields must have an explicit label. Total extraction supports GBP, USD, EUR and the £, $ and € symbols with a decimal point. Other formats remain unconfirmed.

Your input and register stay in this browser tab's memory. Reloading or closing the tab clears them. Export before leaving if you want to keep the register. Exports contain confirmed types and extracted fields, not the original document text. The application makes no network requests and uses locally bundled fonts.

## Source and checks

`src/model.ts` is the original classifier source from Bitbobbin's main website. `model.js` is its standalone JavaScript build. `app.js` and `styles.css` provide the standalone interface. A Node.js 22 or newer development installation can run `node --test tests/*.test.cjs`.

MIT licence applies to application source. See `NOTICE` and the font licence in `brand/`. The Bitbobbin name and brand artwork are not licensed for impersonation or endorsement.
