$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Read-Required {
  param([string]$Label)

  do {
    $value = Read-Host $Label
  } while ([string]::IsNullOrWhiteSpace($value))

  return $value.Trim()
}

Write-Host ""
Write-Host "Configuración de .env.local para GMET Cursos" -ForegroundColor Cyan
Write-Host "Los valores no se suben al repo: .env.local está en .gitignore." -ForegroundColor DarkGray
Write-Host ""

$values = [ordered]@{}
$values["NEXT_PUBLIC_SUPABASE_URL"] = Read-Required "NEXT_PUBLIC_SUPABASE_URL (https://xxx.supabase.co)"
$values["NEXT_PUBLIC_SUPABASE_ANON_KEY"] = Read-Required "NEXT_PUBLIC_SUPABASE_ANON_KEY"
$values["SUPABASE_SERVICE_ROLE_KEY"] = Read-Required "SUPABASE_SERVICE_ROLE_KEY"
$values["GEMINI_API_KEY"] = Read-Required "GEMINI_API_KEY"
$values["GEMINI_MODEL"] = "gemini-3.5-flash-lite"
$values["TAVILY_API_KEY"] = Read-Required "TAVILY_API_KEY"
$values["ADMIN_EMAILS"] = Read-Required "ADMIN_EMAILS (separados por coma)"
$values["CRON_SECRET"] = Read-Required "CRON_SECRET (cadena larga y aleatoria)"

$dbUrl = Read-Host "SUPABASE_DB_URL (opcional, Enter para omitir)"
if (-not [string]::IsNullOrWhiteSpace($dbUrl)) {
  $values["SUPABASE_DB_URL"] = $dbUrl.Trim()
}

$lines = $values.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }
$path = Join-Path $root ".env.local"
[System.IO.File]::WriteAllLines($path, $lines, (New-Object System.Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "Listo: .env.local creado en $path" -ForegroundColor Green
Write-Host "Ahora ejecutá: npx vercel login" -ForegroundColor Yellow
