"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { Course, CourseExtracted } from "@/types/course";
import AdminCourseForm from "@/components/AdminCourseForm";
import AdminCourseTable from "@/components/AdminCourseTable";
import AICoursLoader from "@/components/AICoursLoader";

const TABS: { key: Course["status"]; label: string }[] = [
  { key: "draft", label: "Borradores" },
  { key: "in_review", label: "En edición" },
  { key: "published", label: "Publicados" },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [extractedValues, setExtractedValues] =
    useState<CourseExtracted | null>(null);
  const [activeTab, setActiveTab] = useState<Course["status"]>("draft");
  const [pendingCount, setPendingCount] = useState(0);

  const loadCourses = useCallback(async () => {
    const { data } = await supabase
      .from("courses")
      .select("*, provider:providers(id, name)")
      .order("created_at", { ascending: false });
    setCourses((data ?? []) as Course[]);
  }, []);

  const loadPendingCount = useCallback(async () => {
    const { count } = await supabase
      .from("courses")
      .select("*", { count: "exact", head: true })
      .in("status", ["draft", "in_review"]);
    setPendingCount(count ?? 0);
  }, []);

  useEffect(() => {
    loadCourses();
    loadPendingCount();
  }, [loadCourses, loadPendingCount]);

  const handleDelete = async (id: string) => {
    await supabase.from("courses").delete().eq("id", id);
    loadCourses();
    loadPendingCount();
  };

  const handleSaved = () => {
    setEditingCourse(null);
    loadCourses();
    loadPendingCount();
  };

  const handleStatusChange = async (id: string, status: Course["status"]) => {
    await supabase.from("courses").update({ status }).eq("id", id);
    loadCourses();
    loadPendingCount();
  };

  const handleLogout = async () => {
    const supabaseBrowser = createSupabaseBrowserClient();
    await supabaseBrowser.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <main className="min-h-screen bg-brand-dark px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-fredoka text-3xl text-white">Panel Admin</h1>
            <p className="font-dmsans text-brand-blush">GMET Cursos</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/pendientes"
              className="rounded-lg border border-brand-plum px-4 py-2 font-dmsans text-sm text-brand-blush transition-colors hover:bg-brand-surface"
            >
              {pendingCount > 0 ? `Pendientes (${pendingCount})` : "Pendientes"}
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-brand-plum px-4 py-2 font-dmsans text-sm text-brand-blush transition-colors hover:bg-brand-surface"
            >
              Ver sitio público
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-brand-plum px-4 py-2 font-dmsans text-sm text-brand-blush transition-colors hover:bg-brand-surface"
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <AICoursLoader onExtracted={setExtractedValues} />

        <section className="mb-10 rounded-2xl border border-brand-plum bg-brand-surface p-6">
          <h2 className="mb-4 font-fredoka text-xl text-white">
            {editingCourse ? "Editar curso" : "Nuevo curso"}
          </h2>
          <AdminCourseForm
            course={editingCourse}
            initialValues={extractedValues}
            onSaved={handleSaved}
            onCancelEdit={() => setEditingCourse(null)}
          />
        </section>

        <section>
          <h2 className="mb-4 font-fredoka text-xl text-white">
            Cursos existentes
          </h2>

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
            onEdit={setEditingCourse}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        </section>
      </div>
    </main>
  );
}
