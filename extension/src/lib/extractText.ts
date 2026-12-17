import { MAX_TEXT_LENGTH, MIN_TEXT_LENGTH } from "./config";

export class ExtractionError extends Error {}

const REMOVE_SELECTORS =
  "script, style, noscript, svg, iframe, nav, header, footer, button, select";

function cleanWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  doc.querySelectorAll(REMOVE_SELECTORS).forEach((el) => el.remove());

  // Add a space after block elements so words don't glue together
  doc
    .querySelectorAll("p, div, li, h1, h2, h3, h4, h5, h6, br, tr, section")
    .forEach((el) => el.append(" "));

  const candidates = [
    doc.querySelector("main"),
    doc.querySelector("article"),
    doc.body,
  ];

  for (const candidate of candidates) {
    const text = cleanWhitespace(candidate?.textContent ?? "");
    if (text.length >= MIN_TEXT_LENGTH) return text;
  }
  return "";
}

export async function fetchDocumentText(url: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(url, { credentials: "omit" });
  } catch {
    throw new ExtractionError(
      "Couldn't reach this document. The site may be blocking access."
    );
  }

  if (!response.ok) {
    throw new ExtractionError(
      `The site returned an error (${response.status}), so the document couldn't be read.`
    );
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/pdf")) {
    throw new ExtractionError(
      "This document is a PDF. PDF support hasn't been added yet."
    );
  }

  const body = await response.text();
  const text = contentType.includes("text/plain")
    ? cleanWhitespace(body)
    : htmlToText(body);

  if (text.length < MIN_TEXT_LENGTH) {
    throw new ExtractionError(
      "Couldn't read enough text from this page. It may load its content with JavaScript or require a login."
    );
  }

  return text.slice(0, MAX_TEXT_LENGTH);
}