import { z } from "zod";

export const analyzeRequestSchema = z.object({
  url: z.string().url(),
  type: z.enum(["terms", "privacy", "cookies", "legal"]),
  text: z.string().min(200).max(150000),
});

export const severitySchema = z.enum(["low", "medium", "high"]);

export const findingSchema = z.object({
  category: z.enum([
    "auto_renewal",
    "data_sharing",
    "data_retention",
    "tracking",
    "arbitration",
    "liability",
    "content_rights",
    "account_termination",
    "other",
  ]),
  severity: severitySchema,
  title: z.string(),
  explanation: z.string(),
  evidence: z.string(),
});

export const aiResultSchema = z.object({
  summary: z.string(),
  overallSeverity: severitySchema,
  findings: z.array(findingSchema),
});

export type Finding = z.infer<typeof findingSchema>;
export type AiResult = z.infer<typeof aiResultSchema>;