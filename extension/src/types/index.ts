export type DocumentType = "terms" | "privacy" | "cookies" | "legal";

export interface DetectedDocument {
  title: string;
  url: string;
  type: DocumentType;
}

export interface ScanRequest {
  type: "SCAN_PAGE";
}

export interface ScanResponse {
  documents: DetectedDocument[];
  pageUrl: string;
}