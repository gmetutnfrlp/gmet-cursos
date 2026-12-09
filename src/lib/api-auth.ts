import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isAdminEmail } from "@/lib/admin";

type AdminAuthResult =
  | { user: { id: string; email?: string | null } }
  | { error: NextResponse };

export async function requireAdmin(): Promise<AdminAuthResult> {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: NextResponse.json(
        { success: false, error: "Tenés que iniciar sesión." },
        { status: 401 }
      ),
    };
  }

  if (!isAdminEmail(user.email)) {
    return {
      error: NextResponse.json(
        { success: false, error: "Tu usuario no tiene rol de administrador." },
        { status: 403 }
      ),
    };
  }

  return { user: { id: user.id, email: user.email } };
}
