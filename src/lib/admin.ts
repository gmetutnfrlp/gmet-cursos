function parseAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;

  const admins = parseAdminEmails();

  // Si todavía no se configuró ADMIN_EMAILS, permitimos el acceso en
  // desarrollo para no bloquear el panel recién clonado. En producción,
  // sin allowlist configurada, se niega el acceso.
  if (admins.length === 0) return process.env.NODE_ENV !== "production";

  return admins.includes(email.trim().toLowerCase());
}

export function getAdminEmails(): string[] {
  return parseAdminEmails();
}
