"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Course } from "@/types/course";
import AdminCourseTable from "@/components/AdminCourseTable";

const TABS: { key: "draft" | "in_review"; label: string }[] = [
  { key: "draft", label: "Borrador" },
  { key: "in_review", label: "En edición" },
];

export default function PendingCoursesDashboard() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeTab, setActiveTab] = useState<"draft" | "in_review">("draft");

  const loadCourses = useCallback(async () => {
    const { data } = await supabase
      .from("courses")
      .select("*, provider:providers(id, name)")
      .in("status", ["draft", "in_review"])
      .order("created_at", { ascending: false });
    setCourses((data ?? []) as Course[]);
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleDelete = async (id: string) => {
    await supabase.from("courses").delete().eq("id", id);
    loadCourses();
  };

  const handleStatusChange = async (id: string, status: Course["status"]) => {
    await supabase.from("courses").update({ status }).eq("id", id);
    loadCourses();
  };

  return (
    <main className="min-h-screen bg-brand-dark px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-fredoka text-3xl text-white">Pendientes</h1>
            <p className="font-dmsans text-brand-blush">
              Cursos sin publicar
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-lg border border-brand-plum px-4 py-2 font-dmsans text-sm text-brand-blush transition-colors hover:bg-brand-surface"
          >
            Volver al panel
          </Link>
        </header>

        <div className="mb-4 flex gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-lg border px-4 py-2 font-dmsans text-sm transition-colors ${
                activeTab === tab.key
                  ? "border-brand-pink bg-brand-pink text-white"
                  : "border-brand-plum text-brand-blush hover:bg-brand-surface"
              }`}
            >
              {tab.label} (
              {courses.filter((c) => c.status === tab.key).length})
            </button>
          ))}
        </div>

        <AdminCourseTable
          courses={courses.filter((c) => c.status === activeTab)}
          onEdit={() => router.push("/admin")}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      </div>
    </main>
  );
}
