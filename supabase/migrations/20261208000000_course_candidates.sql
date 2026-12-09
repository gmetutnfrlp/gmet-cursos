-- Migración mínima para la demo de ingesta de cursos.
-- Ejecutar en Supabase → SQL Editor.
--
-- El worker/API usa la service role key, por eso course_candidates queda con
-- RLS habilitado y sin políticas: solo la service role puede leerla/escribirla.

create extension if not exists pgcrypto;

create table if not exists public.course_candidates (
  id uuid primary key default gen_random_uuid(),
  source_url text not null,
  source_domain text,
  title text not null,
  description text,
  provider_name text,
  category text,
  registration_deadline date,
  access_url text,
  age_range text,
  confidence numeric default 0,
  evidence jsonb default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  course_id uuid references public.courses(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create unique index if not exists course_candidates_source_url_key
  on public.course_candidates (source_url);

create index if not exists course_candidates_status_created_at_idx
  on public.course_candidates (status, created_at desc);

alter table public.courses
  add column if not exists source_url text,
  add column if not exists discovered_by text default 'manual';

alter table public.course_candidates enable row level security;

-- No se crean políticas a propósito: la tabla solo se consume desde el
-- servidor con la service role key. El panel admin habla con /api/admin/*.
