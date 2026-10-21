#requires -Version 7.0
[CmdletBinding()]
param([switch]$SkipBuild)

$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$commonGitDir = (& git -C $projectRoot rev-parse --path-format=absolute --git-common-dir).Trim()
$mainCheckout = Split-Path -Parent $commonGitDir
$pksepRoot = [System.IO.Path]::GetFullPath((Join-Path $mainCheckout '../..'))
$composeDirectory = Join-Path $pksepRoot 'chat/.tmp/ai-docker'
$runDirectory = Join-Path $projectRoot '.local-run'
New-Item -ItemType Directory -Force -Path $runDirectory | Out-Null

# Preserve the standard proxy routes and add only the local session endpoint.
$nginx = Get-Content -LiteralPath (Join-Path $composeDirectory 'erp-nginx.conf') -Raw
$sessionLocation = @'
  location = /local-development/session {
    limit_except POST { deny all; }
    proxy_pass http://erp-server:5015/session;
    proxy_set_header Host $http_host;
    proxy_set_header Origin $http_origin;
    add_header Cache-Control "no-store" always;
  }

'@
if ($nginx -notmatch 'location = /local-development/session') {
  $nginx = $nginx.Replace('  location /dev-erp-api/ {', $sessionLocation + '  location /dev-erp-api/ {')
}
$nginxPath = Join-Path $runDirectory 'local-development.nginx.conf'
Set-Content -LiteralPath $nginxPath -Value $nginx

$environmentFile = Join-Path $projectRoot '.env.local'
if (!(Test-Path -LiteralPath $environmentFile)) { throw 'Configure the isolated local .env.local before enabling automatic login.' }
$environment = Get-Content -LiteralPath $environmentFile -Raw
if ($environment -match '(?m)^VITE_LOCAL_DEVELOPMENT_AUTO_LOGIN=') {
  $environment = $environment -replace '(?m)^VITE_LOCAL_DEVELOPMENT_AUTO_LOGIN=.*$', 'VITE_LOCAL_DEVELOPMENT_AUTO_LOGIN=true'
} else {
  $environment += "`nVITE_LOCAL_DEVELOPMENT_AUTO_LOGIN=true`n"
}
Set-Content -LiteralPath $environmentFile -Value $environment

if (!$SkipBuild) {
  Push-Location $projectRoot
  try {
    & bun run build
    if ($LASTEXITCODE -ne 0) { throw 'Local client build failed.' }
  } finally { Pop-Location }
}

# Restart only this helper; passwords, user records and the ERP service stay unchanged.
$stopExistingHelper = @'
const fs = require('node:fs');
for (const name of fs.readdirSync('/proc')) {
  if (!/^\d+$/.test(name) || Number(name) === process.pid) continue;
  try {
    const command = fs.readFileSync(`/proc/${name}/cmdline`, 'utf8').split('\0');
    if (command[1] === '/tmp/knowledge-base-local-session.cjs') process.kill(Number(name), 'SIGTERM');
  } catch {}
}
'@
& docker exec pksep-ai-isolated-erp-server-1 node -e $stopExistingHelper
& docker cp (Join-Path $PSScriptRoot 'session-helper.cjs') pksep-ai-isolated-erp-server-1:/tmp/knowledge-base-local-session.cjs
if ($LASTEXITCODE -ne 0) { throw 'Could not install the local session helper.' }
& docker exec -d -e LOCAL_DEVELOPMENT_AUTO_LOGIN=true pksep-ai-isolated-erp-server-1 node /tmp/knowledge-base-local-session.cjs
if ($LASTEXITCODE -ne 0) { throw 'Could not start the local session helper.' }

$buildPath = (Join-Path $projectRoot 'build').Replace('\', '/')
$nginxMountPath = $nginxPath.Replace('\', '/')
$overridePath = Join-Path $runDirectory 'local-development.override.yml'
@"
services:
  erp-client:
    ports: !override
      - "127.0.0.1:8080:80"
    volumes:
      - "${buildPath}:/usr/share/nginx/html:ro"
      - "${nginxMountPath}:/etc/nginx/conf.d/default.conf:ro"
"@ | Set-Content -LiteralPath $overridePath

# The existing launcher supplies local runtime settings without writing secrets to this override.
. (Join-Path $composeDirectory 'run-compose.ps1') ps erp-client
& docker compose -f (Join-Path $composeDirectory 'compose.yml') -f $overridePath up -d --no-deps --no-build erp-client
if ($LASTEXITCODE -ne 0) { throw 'Could not configure the local-only client.' }
$sessionResponse = Invoke-WebRequest -Uri 'http://127.0.0.1:8080/local-development/session' -Method Post -Headers @{ Origin = 'http://127.0.0.1:8080' } -SessionVariable developmentSession -TimeoutSec 15
$profile = $sessionResponse.Content | ConvertFrom-Json
if ($sessionResponse.StatusCode -ne 200 -or !$profile.id -or !$profile.role.id) { throw 'The local development session could not be verified.' }
$permissionsResponse = Invoke-WebRequest -Uri 'http://127.0.0.1:8080/dev-erp-api/api/authorization/me' -WebSession $developmentSession -TimeoutSec 15
if ($permissionsResponse.StatusCode -ne 200) { throw 'Normal ERP permissions are unavailable for the local session.' }
Write-Output 'Local development: http://127.0.0.1:8080/knowledge-base (automatic local user session)'
