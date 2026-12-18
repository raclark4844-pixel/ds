import type { ComparisonReport } from "./report-pdf/report-types";

export function sanitizeFilenamePart(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "company"
  );
}

export function reportFilename(report: ComparisonReport) {
  return `demore-website-comparison-${sanitizeFilenamePart(report.companyName)}-${sanitizeFilenamePart(report.reportNumber)}.pdf`;
}

export function websiteReviewFilename(recordId: string) {
  return `Demore-Website-Report-${recordId || "Review"}.pdf`;
}
