# Demo: búsqueda de cursos + aprobación + publicación

Esta guía es para dejar la demo funcionando en una URL pública (Vercel) con
fallback local.

## 1. Antes de empezar (30 min)

- [ ] Estar en la rama `zoe`.
- [ ] Tener las claves:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `GEMINI_API_KEY`
  - `TAVILY_API_KEY`
- [ ] Tener un usuario admin creado en Supabase Auth.
- [ ] Definir `ADMIN_EMAILS` con el email de ese usuario.

## 2. Base de datos (10 min)

En Supabase → SQL Editor, ejecutar:

```
supabase/migrations/20261208000000_course_candidates.sql
```

Verificar:

- [ ] Existe la tabla `course_candidates`.
- [ ] `courses` tiene las columnas `source_url` y `discovered_by`.
- [ ] `course_candidates` tiene RLS habilitado y ninguna política (solo la
      service role la usa).

## 3. Variables de entorno (10 min)

### Local: `.env.local`

Copiar `.env.example` y completar. También podés ejecutar el asistente:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
```

La guía de cada credencial está en [`docs/CREDENTIALS.md`](CREDENTIALS.md).

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash-lite
TAVILY_API_KEY=...
ADMIN_EMAILS=tu-email@dominio.com
CRON_SECRET=un-secreto-largo
```

### Vercel

Cargar las mismas variables en Project → Settings → Environment Variables.

`SUPABASE_SERVICE_ROLE_KEY`, `TAVILY_API_KEY`, `GEMINI_API_KEY` y `CRON_SECRET`
son **solo servidor**: no llevan `NEXT_PUBLIC_`.

## 4. Probar local (15 min)

```bash
npm run dev
```

- [ ] Abrir `http://localhost:3000` y ver el catálogo.
- [ ] Abrir `http://localhost:3000/admin/login` e iniciar sesión.
- [ ] Ver la sección **Bandeja de entrada**.
- [ ] Click en **Cargar demo**: deben aparecer 4 candidatos.
- [ ] Click en **Publicar** en uno: debe crear el curso.
- [ ] Abrir `http://localhost:3000` en incógnito: debe verse el curso.
- [ ] Abrir `/admin` en incógnito: debe redirigir al login.

## 5. Deploy en Vercel (20 min)

- [ ] `git push -u origin zoe`.
- [ ] Importar el repo en Vercel.
- [ ] En Settings → Git, poner `zoe` como production branch para la demo.
- [ ] Cargar las variables de entorno.
- [ ] Deploy.
- [ ] En Supabase → Authentication → URL Configuration:
  - Site URL: `https://<proyecto>.vercel.app`
  - Redirect URLs: `https://<proyecto>.vercel.app/**`
  - Agregar también `http://localhost:3000/**`.

## 6. Búsqueda automática diaria (opcional, 5 min)

`vercel.json` ya define:

```json
{
  "crons": [
    { "path": "/api/cron/ingest", "schedule": "0 12 * * *" }
  ]
}
```

Para activarla:

- [ ] Definir `CRON_SECRET` en Vercel.
- [ ] Redeploy.
- [ ] Verificar en Vercel → Cron Jobs que el job aparece.

La corrida automática inserta candidatos `pending`; no publica nada.

## 7. Guion de presentación (5 min)

1. “El sitio público muestra solo cursos aprobados.”
2. “Entro al panel como admin.”
3. “El agente busca cursos en internet con Tavily.”
4. “Gemini extrae los datos y los deja pendientes, con link a la fuente.”
5. “Reviso la fuente y publico uno.”
6. “Abro el sitio en incógnito: el curso ya se ve y no hace falta login.”
7. “El agente no publica solo: la aprobación humana es obligatoria.”

## 8. Plan B

| Falla | Solución |
|---|---|
| Tavily sin créditos o caído | Botón **Cargar demo**. |
| Gemini con error 429 | El fallback heurístico inserta igual los candidatos. |
| Vercel no despliega | Demo local con `npm run dev`. |
| Supabase pausado | Restaurar desde el dashboard. |
| Admin no puede entrar | Revisar `ADMIN_EMAILS` y el email exacto del usuario. |

## 9. Limitaciones de esta demo

- La extracción usa Tavily `include_raw_content` y Jina Reader.
- Trafilatura queda para la fase de GitHub Actions.
- No hay dedupe difuso todavía: solo URL canónica exacta.
- No hay backups automáticos de Supabase free.

Para volver a probar la demo desde cero:

```sql
delete from public.course_candidates
where evidence->>'demo' = 'true';
```
