import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import {
  approveCandidate,
  listPendingCandidates,
  rejectCandidate,
} from "@/lib/ingest";

export const runtime = "nodejs";
export const maxDuration = 60;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const candidates = await listPendingCandidates();
    return NextResponse.json({ success: true, candidates });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: messageOf(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let body: { action?: unknown; id?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "JSON inválido." },
      { status: 400 }
    );
  }

  const action = typeof body.action === "string" ? body.action : "";
  const id = typeof body.id === "string" ? body.id : "";

  if (!id) {
    return NextResponse.json(
      { success: false, error: "Falta el id del candidato." },
      { status: 400 }
    );
  }

  try {
    if (action === "approve") {
      const result = await approveCandidate(id);
      return NextResponse.json({ success: true, ...result });
    }

    if (action === "reject") {
      await rejectCandidate(id);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: "Acción inválida." },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: messageOf(error) },
      { status: 500 }
    );
  }
}
