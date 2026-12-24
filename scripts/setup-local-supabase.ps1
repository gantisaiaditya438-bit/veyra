# Local Supabase setup helper for Windows PowerShell
# Usage: .\scripts\setup-local-supabase.ps1

$ErrorActionPreference = "Stop"

Write-Host "Checking prerequisites..." -ForegroundColor Cyan

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Error "Docker Desktop is not installed or not on PATH. Install Docker Desktop first, or use a hosted Supabase project (see README.md)."
}

if (-not (Get-Command supabase -ErrorAction SilentlyContinue)) {
  Write-Error "Supabase CLI is not installed. Install via Scoop ('scoop install supabase') or npm ('npm install -g supabase')."
}

Write-Host "Starting local Supabase containers..." -ForegroundColor Cyan
supabase start

Write-Host "Resetting database with migrations and seed data..." -ForegroundColor Cyan
supabase db reset

Write-Host "`nCopy the API URL and anon key printed by 'supabase status' into .env.local:" -ForegroundColor Green
supabase status
Write-Host "`nRequired .env.local keys:" -ForegroundColor Yellow
Write-Host "NEXT_PUBLIC_SUPABASE_URL=<API URL>"
Write-Host "NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>"
Write-Host "NEXT_PUBLIC_SITE_URL=http://localhost:3000"
