import type { DocumentType } from "../types";

export interface DocumentRule {
  type: DocumentType;
  text: RegExp; // matched against the link's visible text
  path: RegExp; // matched against the URL path
}

export const DOCUMENT_RULES: DocumentRule[] = [
  {
    type: "privacy",
    text: /^privacy$|privacy\s*(policy|notice|statement|center|centre)|your\s*privacy/i,
    path: /\/privacy([-_]?(policy|notice|statement))?\/?$/i,
  },
  {
    type: "terms",
    text: /^(terms|tos|t&cs?)$|terms\s*(of|and|&)\s*(service|use|sale|conditions)|conditions\s*of\s*use|user\s*agreement/i,
    path: /\/(terms|tos|terms-of-service|terms-of-use|terms-and-conditions|conditions-of-use)\/?$/i,
  },
  {
    type: "cookies",
    text: /cookie\s*(policy|notice|statement)/i,
    path: /\/cookie[-_]?(policy|notice|statement)?\/?$/i,
  },
  {
    type: "legal",
    text: /^legal$|legal\s*(notice|information)/i,
    path: /\/legal\/?$/i,
  },
];

export const MAX_LINK_TEXT_LENGTH = 60;