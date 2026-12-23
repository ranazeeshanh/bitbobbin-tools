# Bitbobbin invoice tools and OCR data

Use the [duplicate invoice checker](https://bitbobbin.com/tools/duplicate-invoice-checker/), [register template](https://bitbobbin.com/tools/invoice-register-template/) and [cost calculator](https://bitbobbin.com/tools/invoice-processing-cost-calculator/) in a browser. You can also save either HTML tool and use it offline. No installation or account is required.

## Try the sample register

Open `duplicate-invoice-checker.html` and choose `sample-register.csv`. You should see three findings.

1. Records 1 and 2 have the same supplier, reference, currency, total and date. Check the original documents for a possible repeat.
2. Records 3 and 4 share a reference but the amounts differ. Check which document is current.
3. Record 8 needs a reference. The checker skips the quote and credit note. Record 5 uses the same number as 1 and 2 but comes from another supplier.

The JSON file `register.json` contains the same eight reviewed records. The blank CSV file `invoice-register.csv` has the same columns as the Document Sorter CSV export. Preserve the Reference column as text. The checker compares exact references after normalizing case and spaces. It does not establish whether a payment happened.

## Try a cost scenario

Open `invoice-processing-cost-calculator.html`. With 300 invoices a month, a change from six minutes to two minutes makes 20 staff hours available. At $18 an hour and $80 in monthly costs, the time is worth $280 after fees. A $1,200 setup cost reduces first year value to $2,160. Change the review time and compare both scenarios. Time saved may have no effect on cash spending.

## Repeat the OCR experiment

Run the [32 browser tests](https://bitbobbin.com/tools/invoice-ocr-benchmark/) or clone the repository, run `python3 -m http.server 8080 --bind 127.0.0.1` at its root and open [the local experiment](http://127.0.0.1:8080/docs/invoices/benchmark.html). The local experiment uses the Document Sorter edition and its reader dependencies in this repository. The small standalone download contains the data and test script. To run the OCR engine locally you need the full repository.

We tested six fictional invoices, one quote and one credit note with Document Sorter 0.2.0 on 23 December 2026. Each text was also drawn in Arial on white PNG images at three sizes. The canvas and type scale together. The controls are plain text. We used headless Chrome 159 on macOS. Fonts, rendering and OCR behavior can vary by system.

| Input | Exact documents out of 8 | Matched values out of 43 | Missing | Incorrect | Intentionally blank out of 5 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Text | 8 | 43 | 0 | 0 | 5 |
| 28 px | 8 | 43 | 0 | 0 | 5 |
| 12 px | 6 | 41 | 2 | 0 | 5 |
| 9 px | 0 | 9 | 30 | 4 | 5 |

At 9 px all four incorrect values were references. These are controlled examples. They measure the reader and field selection rules together and do not estimate accuracy on real invoices. Always review the source document.

`benchmark.json` has each input, expected values, returned values and raw reader text. `field-results.csv` compares every field. Each input condition has 48 fields, including five expected blanks. `research.js` contains the drawing and scoring code. Use `node --test tests/invoice-tools.test.mjs` at the repository root to check the recorded reader outputs and the two tools.

## Citation

Bitbobbin. [Invoice OCR benchmark](https://bitbobbin.com/tools/invoice-ocr-benchmark/). Version 1.0, 23 December 2026. Eight synthetic documents, four input conditions and 192 field comparisons.

The original examples and code in this folder use the included MIT license. The reader dependencies retain the notices in the Document Sorter edition.
