import { strict as assert } from "node:assert";
import { test } from "node:test";
import { samples, sortDocument } from "./model";

test("identifies the invoice in Two totals without choosing a disputed amount", () => {
  const example = samples.find((sample) => sample.name === "Two totals");
  assert.ok(example);
  const receipt = sortDocument(example.text);
  assert.equal(receipt.suggested, "Invoice");
  assert.equal(receipt.reference, "BB-409");
  assert.equal(receipt.amount, null);
});

test("classifies new wording across the three filing types", () => {
  assert.equal(
    sortDocument("Please pay the balance by bank transfer.").suggested,
    "Invoice",
  );
  assert.equal(
    sortDocument("Proposed price valid before ordering.").suggested,
    "Quote",
  );
  assert.equal(
    sortDocument("Returned goods overcharge refund.").suggested,
    "Credit note",
  );
});

test("hands sparse, unknown and conflicting language to a person", () => {
  assert.equal(sortDocument("invoice invoice invoice").suggested, null);
  assert.equal(sortDocument("Call me on Tuesday.").suggested, null);
  assert.match(
    sortDocument("Invoice payment due. Quotation estimate valid.").reason ?? "",
    /Two document types/,
  );
});

test("preserves explicit fields and abstains from guessing or choosing competing totals", () => {
  const explicit = sortDocument("Ref: ST-302\nTotal: GBP 1,240.00");
  assert.equal(explicit.reference, "ST-302");
  assert.equal(explicit.amount, "GBP 1,240.00");
  assert.equal(sortDocument("Total: GBP 10.00\nTotal: GBP 22.00").amount, null);
  assert.equal(
    sortDocument("A box of paper for ten pounds, arriving tomorrow.").amount,
    null,
  );
});
