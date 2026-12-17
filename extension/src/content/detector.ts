import { DOCUMENT_RULES, MAX_LINK_TEXT_LENGTH } from "../constants/keywords";
import type { DetectedDocument } from "../types";

const FALLBACK_TITLES = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  cookies: "Cookie Policy",
  legal: "Legal",
} as const;

function normalizeUrl(href: string): URL | null {
  try {
    const url = new URL(href, window.location.href);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function detectDocuments(): DetectedDocument[] {
  const found = new Map<string, DetectedDocument>();
  const links = document.querySelectorAll<HTMLAnchorElement>("a[href]");

  links.forEach((link) => {
    const rawHref = link.getAttribute("href") ?? "";
    if (rawHref.startsWith("#")) return;

    const url = normalizeUrl(rawHref);
    if (!url) return;

    const text = cleanText(
      link.textContent || link.getAttribute("aria-label") || ""
    );
    const textIsUsable = text.length > 0 && text.length <= MAX_LINK_TEXT_LENGTH;

    for (const rule of DOCUMENT_RULES) {
      const textMatch = textIsUsable && rule.text.test(text);
      const pathMatch = rule.path.test(url.pathname);

      if (textMatch || pathMatch) {
        const key = url.toString();
        if (!found.has(key)) {
          found.set(key, {
            title: textIsUsable ? text : FALLBACK_TITLES[rule.type],
            url: key,
            type: rule.type,
          });
        }
        break;
      }
    }
  });

  return Array.from(found.values());
}