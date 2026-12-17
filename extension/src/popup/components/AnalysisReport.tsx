import { useState } from "react";
import type { AnalyzeApiResponse, Severity } from "../../types";

const SEVERITY_LABELS: Record<Severity, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
};

interface Props {
  docTitle: string;
  data: AnalyzeApiResponse;
  onBack: () => void;
}

function buildReportText(docTitle: string, data: AnalyzeApiResponse): string {
  const { analysis } = data;
  const lines = [
    `TermsGuard report: ${docTitle}`,
    `Overall: ${SEVERITY_LABELS[analysis.severity]}`,
    "",
    analysis.summary,
    "",
  ];
  analysis.findings.forEach((f, i) => {
    lines.push(
      `${i + 1}. [${f.severity.toUpperCase()}] ${f.title}`,
      `   ${f.explanation}`,
      `   Evidence: "${f.evidence}"`,
      ""
    );
  });
  return lines.join("\n");
}

export default function AnalysisReport({ docTitle, data, onBack }: Props) {
  const [copied, setCopied] = useState(false);
  const { analysis } = data;

  async function handleCopy() {
    await navigator.clipboard.writeText(buildReportText(docTitle, data));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="report">
      <button className="link-btn" onClick={onBack}>
        ← Back
      </button>

      <h2 className="report-title">{docTitle}</h2>

      <div className="report-header">
        <span className={`severity severity-${analysis.severity}`}>
          {SEVERITY_LABELS[analysis.severity]}
        </span>
        {data.cached && <span className="note">Saved result</span>}
      </div>

      <p className="report-summary">{analysis.summary}</p>

      {analysis.findings.length === 0 ? (
        <p className="note">No concerning clauses were found.</p>
      ) : (
        <ul className="finding-list">
          {analysis.findings.map((finding, index) => (
            <li key={index} className="finding">
              <div className="finding-head">
                <span className={`severity severity-${finding.severity}`}>
                  {finding.severity}
                </span>
                <strong>{finding.title}</strong>
              </div>
              <p>{finding.explanation}</p>
              <blockquote className="evidence">{finding.evidence}</blockquote>
            </li>
          ))}
        </ul>
      )}

      {!!data.droppedFindings && data.droppedFindings > 0 && (
        <p className="note">
          {data.droppedFindings} item(s) removed because their quotes couldn't
          be verified in the document.
        </p>
      )}

      <button className="primary-btn" onClick={handleCopy}>
        {copied ? "Copied!" : "Copy report"}
      </button>
    </div>
  );
}