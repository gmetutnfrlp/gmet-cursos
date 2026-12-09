export type Provider = {
  id: string; // uuid
  name: string;
  created_at: string;
};

export type Course = {
  id: string; // uuid
  title: string;
  description: string;
  provider_id: string | null; // fk -> providers.id
  provider?: { id: string; name: string }; // join con tabla providers
  category: string; // ej: "Backend", "Data", "IA", "Diseño", etc.
  category_custom: string | null; // texto libre cuando category === "Otro"
  age_range: string | null; // ej: "18-35 años", "Sin límite"
  status: "draft" | "published";
  registration_deadline: string | null; // ISO date, null si no tiene fecha
  access_url: string;
  is_active: boolean; // control manual por si quieren desactivar uno
  source_url?: string | null; // URL original de donde se descubrió el curso
  discovered_by?: "manual" | "agent" | null;
  created_at: string;
};

export type CourseExtracted = {
  title: string | null;
  description: string | null;
  provider: string | null;
  category: string | null;
  registration_deadline: string | null;
  access_url: string | null;
  age_range: string | null;
};

export type CandidateStatus = "pending" | "approved" | "rejected";

export type CourseCandidate = {
  id: string; // uuid
  source_url: string;
  source_domain: string | null;
  title: string;
  description: string | null;
  provider_name: string | null;
  category: string | null;
  registration_deadline: string | null;
  access_url: string | null;
  age_range: string | null;
  confidence: number;
  evidence: Record<string, string> | null;
  status: CandidateStatus;
  course_id: string | null;
  created_at: string;
  reviewed_at: string | null;
};
