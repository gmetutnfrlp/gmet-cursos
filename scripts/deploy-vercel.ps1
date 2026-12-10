# Deploy automático a Vercel usando las variables de .env.local
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File scripts/deploy-vercel.ps1
#
# Requisitos:
#   - Estar logueado en Vercel (npx vercel login) o tener $env:VERCEL_TOKEN.
#   - Tener .env.local con las variables de la demo.

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$envPath = Join-Path $root ".env.local"

if (-not (Test-Path $envPath)) {
  throw "Falta .env.local. Ejecutá primero scripts/setup-env.ps1"
}

$vars = [ordered]@{}
Get-Content $envPath | ForEach-Object {
  if ($_ -match '^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$') {
    $vars[$matches[1]] = $matches[2].Trim().Trim('"')
  }
}

$required = @(
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "ADMIN_EMAILS"
)

$missing = $required | Where-Object {
  -not $vars.Contains($_) -or [string]::IsNullOrWhiteSpace($vars[$_])
}

if ($missing.Count -gt 0) {
  throw "Faltan variables en .env.local: $($missing -join ', ')"
}

$tokenArgs = @()
if ($env:VERCEL_TOKEN) {
  $tokenArgs = @("--token", $env:VERCEL_TOKEN)
}

Write-Host "Linkeando proyecto en Vercel..." -ForegroundColor Cyan
npx vercel link --yes @tokenArgs

foreach ($name in $vars.Keys) {
  $value = $vars[$name]
  if ([string]::IsNullOrWhiteSpace($value)) { continue }

  Write-Host "Configurando $name" -ForegroundColor DarkGray
  npx vercel env rm $name production --yes @tokenArgs 2>$null | Out-Null
  $value | npx vercel env add $name production @tokenArgs | Out-Null
}

Write-Host "Deployando a producción..." -ForegroundColor Cyan
npx vercel --prod --yes @tokenArgs

Write-Host ""
Write-Host "Listo. Verificá /api/health en la URL que devolvió Vercel." -ForegroundColor Green
