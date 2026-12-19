// Keep the PDF bytes in a named File for native sharing, and expose a normal
// download link for browsers that do not support sharing files.
export type PdfDownload = { href: string; filename: string; file: File };

export async function preparePdfDownload(blob: Blob, filename: string): Promise<PdfDownload> {
  if ((await blob.slice(0, 5).text()) !== "%PDF-") {
    throw new Error("The server did not return a PDF file.");
  }
  const file = new File([blob], filename, { type: "application/pdf" });
  return { href: URL.createObjectURL(file), filename, file };
}

type ShareTarget = Partial<Pick<Navigator, "canShare" | "share">>;

export function supportsPdfSharing(
  file: File,
  target: ShareTarget | undefined = typeof navigator === "undefined" ? undefined : navigator,
): boolean {
  try {
    return typeof target?.share === "function" &&
      typeof target.canShare === "function" &&
      target.canShare({ files: [file] });
  } catch {
    return false;
  }
}

// Call from a new user click, before awaiting anything. Mobile browsers require
// transient user activation for the native share sheet.
export function sharePdf(
  file: File,
  target: ShareTarget = navigator,
): Promise<void> {
  if (!supportsPdfSharing(file, target) || !target.share) {
    return Promise.reject(new Error("File sharing is unavailable."));
  }
  return target.share({ files: [file] });
}
