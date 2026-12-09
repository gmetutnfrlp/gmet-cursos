import { NextResponse } from "next/server";
import { runIngest } from "@/lib/ingest";

export const runtime = "nodejs";
export const maxDuration = 300;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// Endpoint pensado para Vercel Cron. No usa sesión de usuario: se autentica
// con CRON_SECRET, que Vercel envía automáticamente como Bearer token.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Falta configurar CRON_SECRET para habilitar la búsqueda automática.",
      },
      { status: 503 }
    );
  }

  const authorization = request.headers.get("authorization");
  if (authorization !== `Bearer ${secret}`) {
    return NextResponse.json(
      { success: false, error: "No autorizado." },
      { status: 401 }
    );
  }

  try {
    const result = await runIngest();
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: messageOf(error) },
      { status: 500 }
    );
  }
}
