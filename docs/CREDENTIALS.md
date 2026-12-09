# Configurar credenciales para la demo

Este script crea `.env.local` en la raíz del repo. No sube nada a GitHub.

## 1. Ejecutar el script

Desde la raíz del repo:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
```

Te va a pedir:

| Variable | Dónde conseguirla |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role (secreta) |
| `GEMINI_API_KEY` | aistudio.google.com → Get API key |
| `TAVILY_API_KEY` | app.tavily.com → API Keys |
| `ADMIN_EMAILS` | El email del usuario admin de Supabase Auth |
| `CRON_SECRET` | Inventá una cadena larga y aleatoria |
| `SUPABASE_DB_URL` | Opcional, solo si querés que la migración se aplique por terminal |

## 2. Iniciar sesión en Vercel

En una terminal interactiva:

```powershell
npx vercel login
```

Completá el login en el navegador. Cuando termine, `npx vercel whoami` debe
mostrar tu usuario.

## 3. Aplicar la migración

En Supabase → SQL Editor, ejecutar:

```
supabase/migrations/20261208000000_course_candidates.sql
```

O, si cargaste `SUPABASE_DB_URL`, se puede aplicar por terminal con `psql`.

## 4. Avisar

Cuando `.env.local` exista y Vercel esté logueado, el agente puede:

1. Desplegar con `npx vercel --prod --yes`.
2. Cargar las variables de entorno en Vercel.
3. Probar `/api/health`, el login y la bandeja.
4. Ejecutar el flujo demo completo.
