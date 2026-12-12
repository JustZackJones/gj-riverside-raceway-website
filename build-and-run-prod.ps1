# build-and-run-prod.ps1

$ErrorActionPreference = "Stop"

# Always run from the project directory
Set-Location -LiteralPath $PSScriptRoot

Write-Host "`nStarting deployment..." -ForegroundColor Cyan

# Pull latest code
Write-Host "`nPulling latest code..." -ForegroundColor Yellow
& git pull origin main
if ($LASTEXITCODE -ne 0) { throw "Git pull failed." }

# Install dependencies
Write-Host "`nInstalling dependencies..." -ForegroundColor Yellow
& npm.cmd install
if ($LASTEXITCODE -ne 0) { throw "NPM install failed." }

# Generate Prisma client
Write-Host "`nGenerating Prisma client..." -ForegroundColor Yellow
& npm.cmd run prisma:generate
if ($LASTEXITCODE -ne 0) { throw "Prisma generation failed." }

# Push database schema
Write-Host "`nPushing database schema..." -ForegroundColor Yellow
& npm.cmd run prisma:push
if ($LASTEXITCODE -ne 0) { throw "Prisma schema push failed." }

# Build Next.js app
Write-Host "`nBuilding Next.js app..." -ForegroundColor Yellow
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Next.js build failed." }

# Verify build
if (-not (Test-Path ".next")) {
    throw "Build failed - .next directory not found!"
}

# Verify Next.js entry point
$nextBin = Join-Path $PSScriptRoot "node_modules/next/dist/bin/next"

if (-not (Test-Path $nextBin)) {
    throw "Next.js executable not found: $nextBin"
}

# Remove existing PM2 process so we can replace its configuration
Write-Host "`nReplacing PM2 process..." -ForegroundColor Yellow
& pm2 delete gj-raceway 2>$null

# Launch Next.js directly through Node
& pm2 start $nextBin --name gj-raceway --interpreter node -- start

if ($LASTEXITCODE -ne 0) {
    throw "PM2 failed to start the application."
}

Write-Host "`nDeployment complete!" -ForegroundColor Green

# Show recent logs (does not continuously tail)
& pm2 logs gj-raceway --lines 20 --nostream