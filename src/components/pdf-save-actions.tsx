import { useState } from "react";
import { Button } from "@/components/ui/button";
import { sharePdf, supportsPdfSharing, type PdfDownload } from "@/lib/pdf-download";

// Each action is a real user tap on a prepared file, not a programmatic click
// after a network request. The share sheet receives the PDF itself, not a URL.
export function PdfSaveActions({ download }: { download: PdfDownload }) {
  const nativeShare = supportsPdfSharing(download.file);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState(false);

  async function save() {
    if (sharing) return;
    setSharing(true);
    setShareError(false);
    try {
      await sharePdf(download.file);
    } catch (error) {
      // Closing the share sheet is not a failure. Keep both actions available.
      if (!(error instanceof Error && error.name === "AbortError")) setShareError(true);
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="space-y-2">
      <p role="status" className="text-sm font-medium text-fg">Your PDF is ready to save.</p>
      <div className="flex flex-wrap items-center gap-2">
        {nativeShare ? (
          <Button type="button" onClick={save} disabled={sharing}>
            {sharing ? "Opening save options…" : "Save or share PDF"}
          </Button>
        ) : null}
        <Button asChild variant={nativeShare ? "outline" : "primary"}>
          <a href={download.href} download={download.filename}>Download PDF</a>
        </Button>
      </div>
      <p className="text-xs text-muted">
        {nativeShare
          ? "On iPhone or iPad, tap Save or share PDF, then choose Save to Files."
          : "If your browser previews the PDF instead of downloading it, use its share or download menu to save the file."}
      </p>
      {shareError ? (
        <p role="alert" className="text-xs text-muted">
          The device could not open its share menu. Use Download PDF instead, or open this site in your regular browser and try again.
        </p>
      ) : null}
    </div>
  );
}
