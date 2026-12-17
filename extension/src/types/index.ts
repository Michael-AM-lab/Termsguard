export type DocumentType = "terms" | "privacy" | "cookies" | "legal";
export type Severity = "low" | "medium" | "high";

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

export interface Finding {
  category: string;
  severity: Severity;
  title: string;
  explanation: string;
  evidence: string;
}

export interface AnalysisResult {
  id: string;
  summary: string;
  severity: Severity;
  findings: Finding[];
}

export interface AnalyzeApiResponse {
  cached: boolean;
  documentId: string;
  droppedFindings?: number;
  analysis: AnalysisResult;
}