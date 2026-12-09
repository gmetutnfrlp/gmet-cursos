import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { runIngest } from "@/lib/ingest";

export const runtime = "nodejs";
export const maxDuration = 120;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let body: {
    demo?: unknown;
    queries?: unknown;
    maxResults?: unknown;
    maxCandidates?: unknown;
  } = {};

  try {
    body = await request.json();
  } catch {
    // El body es opcional: un POST vacío dispara la búsqueda por defecto.
  }

  const queries = Array.isArray(body.queries)
    ? body.queries.filter((query): query is string => typeof query === "string")
    : undefined;

  const maxResults =
    typeof body.maxResults === "number" ? body.maxResults : undefined;

  const maxCandidates =
    typeof body.maxCandidates === "number" ? body.maxCandidates : undefined;

  try {
    const result = await runIngest({
      demo: body.demo === true,
      queries,
      maxResults,
      maxCandidates,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: messageOf(error) },
      { status: 500 }
    );
  }
}
