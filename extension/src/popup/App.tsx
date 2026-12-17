import { useEffect, useState } from "react";
import type { DetectedDocument, ScanRequest, ScanResponse } from "../types";

type Status = "loading" | "ready" | "unavailable";

const TYPE_LABELS: Record<DetectedDocument["type"], string> = {
  privacy: "Privacy",
  terms: "Terms",
  cookies: "Cookies",
  legal: "Legal",
};

export default function App() {
  const [status, setStatus] = useState<Status>("loading");
  const [documents, setDocuments] = useState<DetectedDocument[]>([]);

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
            Found {documents.length} document{documents.length === 1 ? "" : "s"}:
          </p>
          <ul className="doc-list">
            {documents.map((doc) => (
              <li key={doc.url} className="doc-item">
                <span className="doc-badge">{TYPE_LABELS[doc.type]}</span>
                <span className="doc-title">{doc.title}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}