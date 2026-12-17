import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { analyzeRequestSchema } from "../../../lib/ai/schema";
import { analyzeWithGemini, AiUnavailableError } from "../../../lib/ai/analyze";
import { verifyFindings } from "../../../lib/verifyEvidence";
import { hashText } from "../../../lib/hash";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { url, type, text } = parsed.data;
  const contentHash = hashText(text);

  // 1. Cache check
  const existing = await prisma.document.findUnique({
    where: { contentHash },
    include: { analyses: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  if (existing && existing.analyses[0]) {
    const cached = existing.analyses[0];
    return NextResponse.json({
      cached: true,
      documentId: existing.id,
      analysis: {
        id: cached.id,
        summary: cached.summary,
        severity: cached.severity,
        findings: cached.findings,
      },
    });
  }

  // 2. Ask the AI, verify its evidence, save
  try {
    const result = await analyzeWithGemini(text);
    const { verified, dropped } = verifyFindings(text, result.findings);

    const document =
      existing ??
      (await prisma.document.create({
        data: { url, domain: new URL(url).hostname, type, contentHash },
      }));

    const analysis = await prisma.analysis.create({
      data: {
        documentId: document.id,
        summary: result.summary,
        severity: result.overallSeverity,
        findings: verified,
      },
    });

    return NextResponse.json({
      cached: false,
      documentId: document.id,
      droppedFindings: dropped,
      analysis: {
        id: analysis.id,
        summary: analysis.summary,
        severity: analysis.severity,
        findings: analysis.findings,
      },
    });
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error(error);
    return NextResponse.json(
      { error: "Something went wrong while analysing the document." },
      { status: 500 }
    );
  }
}




