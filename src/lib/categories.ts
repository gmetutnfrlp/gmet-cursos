export const CATEGORIES = [
  "Backend",
  "Frontend",
  "Data Analytics",
  "IA / ML",
  "Ciberseguridad",
  "Diseño UX",
  "Project Management",
  "Cloud",
  "Otro",
] as const;

export const OTRO_CATEGORY = "Otro";

export function normalizeCategory(category?: string | null): {
  category: string;
  categoryCustom: string | null;
} {
  const clean = category?.trim();

  if (!clean) {
    return { category: OTRO_CATEGORY, categoryCustom: null };
  }

  const match = CATEGORIES.find(
    (item) => item.toLowerCase() === clean.toLowerCase()
  );

  if (match) {
    return { category: match, categoryCustom: null };
  }

  return { category: OTRO_CATEGORY, categoryCustom: clean };
}
