import type { Finding } from "./ai/schema";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function verifyFindings(sourceText: string, findings: Finding[]) {
  const source = normalize(sourceText);
  const verified: Finding[] = [];
  let dropped = 0;

  for (const finding of findings) {
    const quote = normalize(finding.evidence);
    if (quote.length >= 15 && source.includes(quote)) {
      verified.push(finding);
    } else {
      dropped++;
    }
  }

  return { verified, dropped };
}