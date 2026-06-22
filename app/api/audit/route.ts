import { NextResponse } from "next/server";
import { auditWebsite } from "@/lib/firecrawl";

export async function POST(request: Request) {
  let body: { url?: string };

  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json(
      { error: "Envie um JSON valido com a URL do site." },
      { status: 400 }
    );
  }

  if (!body.url) {
    return NextResponse.json(
      { error: "Informe a URL do site para auditoria." },
      { status: 400 }
    );
  }

  const normalizedUrl = normalizeUrl(body.url);

  if (!normalizedUrl) {
    return NextResponse.json(
      { error: "Informe uma URL valida para auditar o site." },
      { status: 400 }
    );
  }

  try {
    const auditResult = await auditWebsite(normalizedUrl);

    return NextResponse.json(auditResult);
  } catch {
    return NextResponse.json(
      {
        error:
          "Nao foi possivel auditar o site agora. Tente novamente em instantes."
      },
      { status: 500 }
    );
  }
}

function normalizeUrl(url: string) {
  try {
    const trimmedUrl = url.trim();
    const urlWithProtocol = /^https?:\/\//i.test(trimmedUrl)
      ? trimmedUrl
      : `https://${trimmedUrl}`;
    const parsedUrl = new URL(urlWithProtocol);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return null;
    }

    if (isPrivateOrLocalHost(parsedUrl.hostname)) {
      return null;
    }

    return parsedUrl.toString();
  } catch {
    return null;
  }
}

function isPrivateOrLocalHost(hostname: string) {
  const host = hostname.toLowerCase();

  return (
    host === "localhost" ||
    host.endsWith(".local") ||
    host === "0.0.0.0" ||
    host === "127.0.0.1" ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}
