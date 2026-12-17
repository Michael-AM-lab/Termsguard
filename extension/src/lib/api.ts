import { API_BASE_URL } from "./config";
import type { AnalyzeApiResponse, DocumentType } from "../types";

export class ApiError extends Error {}

interface AnalyzeInput {
  url: string;
  type: DocumentType;
  text: string;
}

export async function analyzeDocument(
  input: AnalyzeInput
): Promise<AnalyzeApiResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new ApiError(
      "Couldn't reach the TermsGuard server. Is it running?"
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.error ?? "The analysis failed. Please try again."
    );
  }

  return data as AnalyzeApiResponse;
}