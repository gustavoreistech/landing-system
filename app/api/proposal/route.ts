import { NextResponse } from "next/server";
import { sanitizeDiagnosticData } from "@/lib/diagnostic-safety";
import { slugify } from "@/lib/formatters";
import { generateProposalPdf } from "@/lib/pdf";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    console.error("[proposal-api] Payload JSON invalido.");

    return NextResponse.json(
      { error: "Envie os dados do diagnostico em JSON valido." },
      { status: 400 }
    );
  }

  console.info("[proposal-api] Inicio da geracao de proposta.", {
    companyName: getCompanyName(payload)
  });

  const diagnosticData = sanitizeDiagnosticData(payload);

  if (!diagnosticData) {
    console.error("[proposal-api] Payload de diagnostico incompleto.");

    return NextResponse.json(
      { error: "Diagnostico incompleto para gerar proposta." },
      { status: 400 }
    );
  }

  console.info("[proposal-api] Payload validado.", {
    companyName: diagnosticData.leadInfo.companyName,
    hasAuditResult: Boolean(diagnosticData.auditResult),
    hasScores: Boolean(diagnosticData.scores)
  });

  try {
    const pdf = await generateProposalPdf({
      ...diagnosticData,
      generatedAt: new Date().toISOString()
    });

    if (!(pdf instanceof Uint8Array) || pdf.byteLength === 0) {
      throw new Error("Gerador de PDF retornou conteudo vazio ou invalido.");
    }

    const filename = `${slugify(diagnosticData.leadInfo.companyName) || "diagnostico"}-proposta.pdf`;

    console.info("[proposal-api] Proposta gerada com sucesso.", {
      filename,
      bytes: pdf.byteLength
    });

    return new Response(new Blob([Buffer.from(pdf)]), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Erro desconhecido";

    console.error("[proposal-api] Falha ao gerar proposta.", {
      message: errorMessage
    });

    return NextResponse.json(
      { error: "Falha ao gerar proposta", details: errorMessage },
      { status: 500 }
    );
  }
}

function getCompanyName(value: unknown) {
  if (!value || typeof value !== "object") {
    return "desconhecido";
  }

  const payload = value as { leadInfo?: { companyName?: string } };
  return payload.leadInfo?.companyName || "desconhecido";
}
