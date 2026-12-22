/* Bitbobbin classifier, generated from src/model.ts. MIT. */
(function(root){
'use strict';
const kinds = ["Invoice", "Quote", "Credit note"]         ;
                                                  

const training                                 = {
  Invoice: [
    "Invoice for services supplied. Payment due within thirty days.",
    "Invoice total payable by bank transfer. Please remit payment.",
    "Payment request for completed work. Outstanding balance now due.",
    "Invoice for goods delivered. Amount due under our payment terms.",
    "Please pay the outstanding invoice balance before the due date.",
  ],
  Quote: [
    "Quotation for proposed work. Estimate valid for fourteen days.",
    "Estimated cost for the requested items. Please confirm acceptance.",
    "Quote for materials and delivery, subject to approval.",
    "Proposed price for the project. This estimate expires next month.",
    "Quotation valid until the expiry date. Accept before ordering.",
  ],
  "Credit note": [
    "Credit note for returned goods. Refund issued to your account.",
    "Credit issued for an overcharge. This adjustment reduces the balance.",
    "Credit note for a duplicate charge, applied against the invoice.",
    "Refund for damaged items. We credited the original purchase.",
    "A credit adjustment has been issued for the returned order.",
  ],
};

const samples = [
  {
    name: "Print invoice",
    text: "INVOICE\nReference: BB-208\nPrinting and binding, 40 copies.\nTotal: GBP 240.00\nPayment due within fourteen days.",
  },
  {
    name: "Paper quote",
    text: "QUOTATION\nReference: BB-314\nRecycled paper and delivery.\nTotal: GBP 185.00\nThis estimate is valid for ten days.",
  },
  {
    name: "Credit slip",
    text: "CREDIT NOTE\nReference: BB-092\nTwo returned paper packs. We issued a refund.\nTotal: GBP 32.00",
  },
  {
    name: "Two totals",
    text: "INVOICE\nReference: BB-409\nPlease pay the balance by bank transfer.\nTotal: USD 10.00\nTotal: USD 22.00",
  },
  {
    name: "Unclear note",
    text: "Reference: BB-117\nCould you call the workshop about next Tuesday? The envelope is on the shelf.",
  },
]         ;

const stop = new Set(
  "the for and from your this with under our into before has been are please have will was now within that until their may next month days date ten fourteen thirty two total".split(
    " ",
  ),
);

function words(text        )              {
  return new Set(
    (text.toLowerCase().match(/[a-z]+/g) ?? []).filter(
      (word) => word.length > 2 && !stop.has(word),
    ),
  );
}

const examples = kinds.flatMap((kind) =>
  training[kind].map((text) => ({ kind, text, terms: words(text) })),
);
const frequencies = new Map                ();
for (const example of examples) {
  for (const term of example.terms)
    frequencies.set(term, (frequencies.get(term) ?? 0) + 1);
}

// Binary term frequency keeps a repeated word from overwhelming the rest of a short document.
const weights = new Map(
  [...frequencies].map(([term, count]) => [
    term,
    1 + Math.log((examples.length + 1) / (count + 1)),
  ]),
);
function magnitude(terms             ) {
  return Math.sqrt(
    [...terms].reduce(
      (total, term) => total + (weights.get(term) ?? 0) ** 2,
      0,
    ),
  );
}
const indexed = examples.map((example) => ({
  ...example,
  length: magnitude(example.terms),
}));

function extractOne(text        , regex        ) {
  const matches = [
    ...new Set(Array.from(text.matchAll(regex), (match) => match[1].trim())),
  ];
  return matches.length === 1 ? matches[0] : null;
}

function sortDocument(input        ) {
  const terms = words(input);
  const length = magnitude(terms);
  const ranked = indexed
    .map((example) => {
      const matched = [...example.terms].filter((term) => terms.has(term));
      const dot = matched.reduce(
        (total, term) => total + (weights.get(term) ?? 0) ** 2,
        0,
      );
      return {
        kind: example.kind,
        text: example.text,
        matched,
        similarity: length ? dot / (length * example.length) : 0,
      };
    })
    .sort((a, b) => b.similarity - a.similarity);
  const best = ranked[0];
  const other = ranked.find((example) => example.kind !== best.kind) ;
  const supported = best.matched.length >= 2 && best.similarity >= 0.35;
  const conflicting =
    supported &&
    other.matched.length >= 2 &&
    (best.similarity - other.similarity < 0.12 ||
      (other.similarity >= 0.33 && other.similarity >= best.similarity * 0.6));
  const suggested = supported && !conflicting ? best.kind : null;
  return {
    suggested,
    reason: !supported
      ? "The text shares too few distinctive words with a labelled example."
      : conflicting
        ? "Two document types match closely."
        : null,
    example: best.matched.length ? best.text : null,
    matched: best.matched,
    reference: extractOne(
      input,
      /^\s*(?:reference|ref|document no\.?)[ \t]*[:#][ \t]*([A-Z0-9][A-Z0-9./_-]{0,49})[ \t]*$/gim,
    ),
    amount: extractOne(
      input,
      /^\s*(?:grand total|total|amount due)[ \t]*:[ \t]*((?:(?:GBP|USD|EUR)[ \t]+|[£$€][ \t]*)-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{2})?)[ \t]*$/gim,
    ),
  };
}

function registerCSV(entries){ const field=value=>'"'+String(value??'').replace(/"/g,'""')+'"'; return '\ufeff'+[['Type','Reference','Total'],...entries.map(e=>[e.kind,e.reference,e.amount])].map(row=>row.map(field).join(',')).join('\r\n')+'\r\n'; }
const api={kinds,samples,sortDocument,registerCSV};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BitbobbinSorter=api;
})(typeof globalThis!=='undefined'?globalThis:this);
