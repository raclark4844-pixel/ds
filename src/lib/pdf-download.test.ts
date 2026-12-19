import assert from "node:assert/strict";
import { test } from "node:test";
import { preparePdfDownload, sharePdf, supportsPdfSharing } from "./pdf-download.ts";

test("prepares a named PDF file and a downloadable URL with identical bytes", async () => {
  const payload = "%PDF-1.7\nTest bytes";
  const download = await preparePdfDownload(new Blob([payload]), "comparison.pdf");
  try {
    assert.equal(download.filename, "comparison.pdf");
    assert.equal(download.file.name, download.filename);
    assert.equal(download.file.type, "application/pdf");
    assert.equal(await download.file.text(), payload);
    const response = await fetch(download.href);
    assert.equal(response.headers.get("Content-Type"), "application/pdf");
    assert.equal(await response.text(), payload);
  } finally {
    URL.revokeObjectURL(download.href);
  }
});

test("rejects an error page disguised as a PDF", async () => {
  await assert.rejects(
    preparePdfDownload(new Blob(["<html>error</html>"], { type: "application/pdf" }), "bad.pdf"),
    /did not return a PDF/,
  );
});

test("detects file sharing support, not just link sharing support", () => {
  const file = new File(["%PDF-"], "comparison.pdf", { type: "application/pdf" });
  assert.equal(supportsPdfSharing(file, {}), false);
  assert.equal(supportsPdfSharing(file, { share: async () => {} }), false);
  assert.equal(supportsPdfSharing(file, { canShare: () => true }), false);
  assert.equal(supportsPdfSharing(file, { canShare: () => false, share: async () => {} }), false);
  assert.equal(supportsPdfSharing(file, { canShare: () => { throw new Error("blocked"); }, share: async () => {} }), false);
  assert.equal(supportsPdfSharing(file, { canShare: (data) => data?.files?.[0] === file, share: async () => {} }), true);
});

test("invokes native share immediately with the actual file, not the page or blob URL", async () => {
  const file = new File(["%PDF-"], "comparison.pdf", { type: "application/pdf" });
  let called = false;
  const result = sharePdf(file, {
    canShare: () => true,
    share: async (data) => {
      called = true;
      assert.deepEqual(data, { files: [file] });
    },
  });
  assert.equal(called, true, "share must be invoked during the user's tap, before any await");
  await result;
});

test("unavailable or cancelled native sharing rejects without navigating or changing the PDF", async () => {
  const file = new File(["%PDF-"], "comparison.pdf", { type: "application/pdf" });
  await assert.rejects(sharePdf(file, {}), /unavailable/);
  const cancelled = new DOMException("Cancelled", "AbortError");
  await assert.rejects(
    sharePdf(file, { canShare: () => true, share: async () => { throw cancelled; } }),
    (error) => error === cancelled,
  );
  assert.equal(await file.text(), "%PDF-");
});
