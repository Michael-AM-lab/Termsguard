import { useEffect, useState } from "react";
import type {
  AnalyzeApiResponse,
  DetectedDocument,
  ScanRequest,
  ScanResponse,
} from "../types";
import { ExtractionError, fetchDocumentText } from "../lib/extractText";
import { ApiError, analyzeDocument } from "../lib/api";
import AnalysisReport from "./components/AnalysisReport";

type ScanStatus = "loading" | "ready" | "unavailable";

type AnalysisState =
  | { phase: "idle" }
  | { phase: "working"; doc: DetectedDocument; step: string }
  | { phase: "done"; doc: DetectedDocument; result: AnalyzeApiResponse }
  | { phase: "error"; doc: DetectedDocument; message: string };

const TYPE_LABELS: Record<DetectedDocument["type"], string> = {
  privacy: "Privacy",
  terms: "Terms",
  cookies: "Cookies",
  legal: "Legal",
};

export default function App() {
  const [status, setStatus] = useState<ScanStatus>("loading");
  const [documents, setDocuments] = useState<DetectedDocument[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisState>({ phase: "idle" });

  useEffect(() => {
    async function scan() {
      try {
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (!tab?.id) {
          setStatus("unavailable");
          return;
        }
        const request: ScanRequest = { type: "SCAN_PAGE" };
        const response: ScanResponse = await chrome.tabs.sendMessage(
          tab.id,
          request
        );
        setDocuments(response.documents);
        setStatus("ready");
      } catch {
        setStatus("unavailable");
      }
    }
    scan();
  }, []);

  async function handleAnalyze(doc: DetectedDocument) {
    try {
      setAnalysis({ phase: "working", doc, step: "Reading the document..." });
      const text = await fetchDocumentText(doc.url);

      setAnalysis({
        phase: "working",
        doc,
        step: "Analysing with AI. This can take a few seconds...",
      });
      const result = await analyzeDocument({
        url: doc.url,
        type: doc.type,
        text,
      });

      setAnalysis({ phase: "done", doc, result });
    } catch (error) {
      const message =
        error instanceof ExtractionError || error instanceof ApiError
          ? error.message
          : "Something unexpected went wrong.";
      setAnalysis({ phase: "error", doc, message });
    }
  }

  // ----- Analysis views -----
  if (analysis.phase === "working") {
    return (
      <main className="popup">
        <h1>TermsGuard</h1>
        <p>{analysis.doc.title}</p>
        <p className="note">{analysis.step}</p>
        <p className="note">Keep this popup open until it finishes.</p>
      </main>
    );
  }

  if (analysis.phase === "done") {
    return (
      <main className="popup">
        <AnalysisReport
          docTitle={analysis.doc.title}
          data={analysis.result}
          onBack={() => setAnalysis({ phase: "idle" })}
        />
      </main>
    );
  }

  if (analysis.phase === "error") {
    return (
      <main className="popup">
        <h1>TermsGuard</h1>
        <p className="error">{analysis.message}</p>
        <button
          className="link-btn"
          onClick={() => setAnalysis({ phase: "idle" })}
        >
          ← Back
        </button>
      </main>
    );
  }

  // ----- Document list view -----
  return (
    <main className="popup">
      <h1>TermsGuard</h1>

      {status === "loading" && <p>Scanning this page...</p>}

      {status === "unavailable" && (
        <p>
          Can't scan this page. Try a normal website, or refresh the page and
          open TermsGuard again.
        </p>
      )}

      {status === "ready" && documents.length === 0 && (
        <p>No legal documents found on this page.</p>
      )}

      {status === "ready" && documents.length > 0 && (
        <>
          <p>
            Found {documents.length} document
            {documents.length === 1 ? "" : "s"}:
          </p>
          <ul className="doc-list">
            {documents.map((doc) => (
              <li key={doc.url} className="doc-item">
                <span className="doc-badge">{TYPE_LABELS[doc.type]}</span>
                <span className="doc-title">{doc.title}</span>
                <button
                  className="analyze-btn"
                  onClick={() => handleAnalyze(doc)}
                >
                  Analyze
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}