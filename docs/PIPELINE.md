# Cómo funciona la búsqueda de cursos

## Resumen para presentar

El sistema combina un buscador para agentes (Tavily) con un modelo de lenguaje
(Gemini) y una cola de revisión en Supabase. **El agente nunca publica solo**:
deja los cursos en estado `pending` y un administrador decide qué se publica.

```
Tavily Search  →  extracción de texto  →  Gemini arma el JSON
      →  Supabase course_candidates (pending)
      →  Admin revisa y publica
      →  Sitio público muestra solo cursos published + is_active
```

## Herramientas y por qué

| Etapa | Herramienta | Rol |
|---|---|---|
| Descubrimiento | **Tavily Search API** | Busca cursos en la web con filtros de país, idioma y fecha. Reemplaza a Google Alerts, que no tiene API. |
| Extracción | **Tavily `include_raw_content`** y **Jina Reader** | Obtienen el texto limpio de la página. En la demo se usa esto para no sumar un servicio Python. |
| Extracción (producción) | **Trafilatura** | Mejor precisión en landing pages de cursos. Se ejecutará en GitHub Actions en la próxima fase. |
| Armado del JSON | **Gemini Flash / Flash-Lite** | Extrae título, descripción, proveedor, categoría, fecha, edad, evidencia y confianza. |
| Cola de revisión | **Supabase Postgres** | Guarda `course_candidates` con estado `pending`. |
| Publicación | **Admin GMET** | Revisa la fuente y publica. Es el único que escribe en `courses`. |
| Automatización | **Vercel Cron** | Ejecuta la búsqueda una vez por día si `CRON_SECRET` está configurado. |

## Frecuencia

### Hoy (demo)

- **Manual:** botón “Buscar cursos ahora” en la bandeja de entrada.
- **Automática opcional:** Vercel Cron todos los días a las **12:00 UTC**
  (09:00 en Argentina), configurado en `vercel.json`.
- La corrida automática solo se activa si existe la variable `CRON_SECRET`.
  Vercel la envía como `Authorization: Bearer <CRON_SECRET>`.

### Producción (próxima fase)

- **GitHub Actions**, una vez por día.
- 6-8 búsquedas por corrida.
- Barrido semanal más profundo con `search_depth: advanced`.
- Trafilatura como extractor principal y Jina como fallback.

## Volumen y costo

| Recurso | Uso diario | Límite free | Costo |
|---|---|---|---|
| Tavily | 2 búsquedas + ~4 extracciones | 1.000 créditos/mes | USD 0 |
| Gemini | ~4 requests | ~20/día Flash o ~500/día Flash-Lite | USD 0 |
| Supabase | ~4 filas nuevas | 500 MB | USD 0 |
| Vercel Cron | 1 ejecución | 1 por día en Hobby | USD 0 |

Con 2 búsquedas diarias se usan ~60 créditos de Tavily al mes. Hay margen para
subir a 8 búsquedas diarias (~240 créditos) sin salir del plan free.

## Por qué Tavily y no Google Alerts

- Google Alerts **no tiene API oficial**. Solo existe un workaround de RSS,
  indocumentado, que puede dejar de funcionar.
- Google Alerts detecta menciones en noticias, no páginas nuevas de cursos.
- Tavily permite filtrar por `country`, `language`, `time_range` y dominios,
  y devuelve resultados estructurados listos para un agente.
- Tavily tiene 1.000 créditos gratis por mes y acceso gratuito para estudiantes.

## Qué ve el administrador

1. Una tarjeta por candidato con título, proveedor, categoría, fecha y
   confianza.
2. Link directo a la fuente original.
3. Evidencia textual de costo, idioma, modalidad y fecha cuando Gemini la
   encuentra.
4. Acciones: **Publicar**, **Rechazar** y **Ver fuente**.
5. Al publicar, el curso se crea con `status = published` e `is_active = true`.

## Qué ve el público

- Solo cursos `published` + `is_active = true`.
- Sin login.
- Los cursos vencidos se muestran al final con opacidad reducida (lógica ya
  existente en `courseUtils`).

## Limitación actual de la demo

La demo usa el contenido que devuelve Tavily y, si falta, Jina Reader. Todavía
no usa Trafilatura. Eso queda para la fase de GitHub Actions, porque Trafilatura
es Python y no conviene meterlo en una función de Vercel.

## Guion corto para la presentación

1. “El sitio público muestra solo cursos aprobados.”
2. “Entro al panel como admin.”
3. “El agente busca cursos en internet con Tavily.”
4. “Gemini extrae los datos y los deja pendientes, con link a la fuente.”
5. “Reviso la fuente y publico uno.”
6. “Abro el sitio en incógnito: el curso ya se ve y no hace falta login.”
7. “El agente no publica solo: la aprobación humana es obligatoria.”
