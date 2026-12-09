"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  ExternalLink,
  Inbox,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { parseDateOnly } from "@/lib/courseUtils";
import type { CourseCandidate } from "@/types/course";

interface CandidateInboxProps {
  onApproved: () => void;
}

type IngestResponse = {
  success?: boolean;
  inserted?: number;
  skipped?: number;
  found?: number;
  usedDemo?: boolean;
  errors?: string[];
  error?: string;
};

function formatDeadline(deadline: string | null) {
  if (!deadline) return "Sin fecha límite";
  return `Hasta ${parseDateOnly(deadline).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })}`;
}

function confidenceClass(confidence: number) {
  if (confidence >= 0.8) return "bg-green-500/15 text-green-400";
  if (confidence >= 0.5) return "bg-yellow-500/15 text-yellow-400";
  return "bg-gray-500/15 text-gray-400";
}

export default function CandidateInbox({ onApproved }: CandidateInboxProps) {
  const [candidates, setCandidates] = useState<CourseCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isIngesting, setIsIngesting] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/candidates", {
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.error ?? "No se pudieron cargar los candidatos.");
        return;
      }

      setCandidates((result.candidates ?? []) as CourseCandidate[]);
      setError(null);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleIngest = async (demo = false) => {
    setIsIngesting(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo }),
      });
      const result = (await response.json()) as IngestResponse;

      if (!response.ok || !result.success) {
        setError(result.error ?? "No se pudo buscar cursos.");
        return;
      }

      const inserted = result.inserted ?? 0;
      const found = result.found ?? 0;
      const skipped = result.skipped ?? 0;

      setMessage(
        result.usedDemo
          ? inserted > 0
            ? `Demo cargada: ${inserted} candidato(s) nuevo(s).`
            : "La demo ya estaba cargada. Revisá los candidatos pendientes."
          : inserted > 0
            ? `Búsqueda terminada: ${inserted} candidato(s) nuevo(s) de ${found} encontrados (${skipped} omitidos).`
            : `La búsqueda terminó sin candidatos nuevos (${found} encontrados, ${skipped} omitidos). Probá con "Cargar demo".`
      );

      if (result.errors && result.errors.length > 0) {
        setError(result.errors.slice(0, 2).join(" · "));
      }

      await load();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setIsIngesting(false);
    }
  };

  const handleAction = async (id: string, action: "approve" | "reject") => {
    setActionId(id);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, id }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.error ?? "No se pudo procesar el candidato.");
        return;
      }

      setMessage(
        action === "approve"
          ? "Curso publicado. Ya se puede ver en el sitio público."
          : "Candidato rechazado."
      );

      if (action === "approve") onApproved();

      await load();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setActionId(null);
    }
  };

  const actionButton =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-dmsans text-sm font-medium transition-colors disabled:opacity-60";

  return (
    <section className="mb-10 rounded-2xl border border-brand-plum bg-brand-surface p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-fredoka text-xl text-white">
            <Inbox className="text-brand-pink" size={20} />
            Bandeja de entrada
            {candidates.length > 0 && (
              <span className="rounded-full bg-brand-pink px-2 py-0.5 font-dmsans text-xs text-white">
                {candidates.length}
              </span>
            )}
          </h2>
          <p className="mt-1 font-dmsans text-sm text-gray-400">
            Cursos encontrados por el agente. Revisá la fuente y publicá
            manualmente.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleIngest(false)}
            disabled={isIngesting}
            className={`${actionButton} bg-brand-pink text-white hover:bg-brand-hot`}
          >
            {isIngesting ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Buscando...
              </>
            ) : (
              <>
                <Search size={16} />
                Buscar cursos ahora
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleIngest(true)}
            disabled={isIngesting}
            className={`${actionButton} border border-brand-plum text-brand-blush hover:bg-brand-plum`}
          >
            <Sparkles size={16} />
            Cargar demo
          </button>

          <button
            type="button"
            onClick={load}
            disabled={isLoading || isIngesting}
            className={`${actionButton} border border-brand-plum text-brand-blush hover:bg-brand-plum`}
            aria-label="Recargar candidatos"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {message && (
        <p className="mb-3 rounded-lg bg-green-500/10 px-3 py-2 font-dmsans text-sm text-green-400">
          {message}
        </p>
      )}

      {error && (
        <p className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 font-dmsans text-sm text-red-400">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="flex items-center gap-2 font-dmsans text-sm text-gray-400">
          <Loader2 className="animate-spin" size={16} />
          Cargando candidatos...
        </p>
      ) : candidates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-brand-plum px-4 py-8 text-center">
          <p className="font-dmsans text-sm text-gray-400">
            No hay candidatos pendientes. Probá con “Buscar cursos ahora” o
            “Cargar demo”.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {candidates.map((candidate) => {
            const isWorking = actionId === candidate.id;
            const confidence = Math.round((candidate.confidence ?? 0) * 100);

            return (
              <article
                key={candidate.id}
                className="rounded-xl border border-brand-plum bg-brand-dark p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-dmsans text-xs text-brand-blush">
                      {candidate.provider_name ?? "Proveedor sin identificar"}
                      {candidate.source_domain
                        ? ` · ${candidate.source_domain}`
                        : ""}
                    </p>
                    <h3 className="font-fredoka text-lg leading-tight text-white">
                      {candidate.title}
                    </h3>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 font-dmsans text-xs font-medium ${confidenceClass(
                      candidate.confidence ?? 0
                    )}`}
                  >
                    {confidence}% confianza
                  </span>
                </div>

                {candidate.evidence?.demo === "true" && (
                  <span className="mt-2 inline-flex rounded-full bg-brand-plum px-2 py-0.5 font-dmsans text-[10px] uppercase tracking-wide text-brand-blush">
                    Demo
                  </span>
                )}

                {candidate.description && (
                  <p className="mt-2 line-clamp-3 font-dmsans text-sm text-gray-300">
                    {candidate.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-dmsans text-xs text-gray-400">
                  <span>{candidate.category ?? "Sin categoría"}</span>
                  <span>{formatDeadline(candidate.registration_deadline)}</span>
                  {candidate.age_range && <span>{candidate.age_range}</span>}
                  {candidate.evidence?.cost && (
                    <span>Costo: {candidate.evidence.cost}</span>
                  )}
                  {candidate.evidence?.modality && (
                    <span>Modalidad: {candidate.evidence.modality}</span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <a
                    href={candidate.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-plum px-3 py-1.5 font-dmsans text-sm text-brand-blush transition-colors hover:bg-brand-plum"
                  >
                    Ver fuente
                    <ExternalLink size={14} />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleAction(candidate.id, "approve")}
                    disabled={isWorking}
                    className={`${actionButton} bg-brand-pink text-white hover:bg-brand-hot`}
                  >
                    {isWorking ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <Check size={16} />
                    )}
                    Publicar
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAction(candidate.id, "reject")}
                    disabled={isWorking}
                    className={`${actionButton} border border-red-900 text-red-400 hover:bg-red-950`}
                  >
                    <X size={16} />
                    Rechazar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
