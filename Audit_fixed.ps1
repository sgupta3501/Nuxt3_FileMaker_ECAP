<# 
  File: Audit.ps1  (ASCII-safe)
  Purpose: Read-only modernization audit for a FileMaker/Node.js project.
#>

param(
  [switch]$SkipSmokeTests
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$PSDefaultParameterValues['Out-File:Encoding'] = 'utf8'

# ---------- prereqs ----------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Error 'Node is not installed'; exit 1 }
if (-not (Get-Command npm  -ErrorAction SilentlyContinue)) { Write-Error 'npm is not installed';  exit 1 }

# ---------- audit folder ----------
$stamp     = Get-Date -Format 'yyyyMMdd-HHmmss'
$AUDIT_DIR = Join-Path (Get-Location) ('modernization-audit-{0}' -f $stamp)
New-Item -ItemType Directory -Path $AUDIT_DIR | Out-Null
$auditFile = Join-Path $AUDIT_DIR 'audit-results.txt'

# ---------- env snapshot ----------
$envTemplate = @'
=== CURRENT ENVIRONMENT ===
Node.js Version: {0}
NPM Version: {1}
Date: {2}
Project Root: {3}

'@
$envText = $envTemplate -f (node -v 2>$null), (npm -v 2>$null), (Get-Date), (Get-Location)
$envText | Out-File -FilePath $auditFile

# ---------- discover package.json (exclude node_modules) ----------
$rootPath = (Get-Location).Path
Write-Host ('[INFO] Discovering packages in: {0}' -f $rootPath)

$pkgFiles = Get-ChildItem -Recurse -Filter package.json -File |
  Where-Object { $_.FullName -notmatch '\\node_modules\\|/node_modules/' }

'=== PACKAGE.JSON LOCATIONS ===' | Out-File -Append $auditFile
$pkgFiles.FullName | Out-File -Append $auditFile
'' | Out-File -Append $auditFile

# ---------- lock files ----------
'=== LOCK FILES ===' | Out-File -Append $auditFile
(Get-ChildItem -Recurse -File -Include yarn.lock, package-lock.json, npm-shrinkwrap.json).FullName |
  Out-File -Append $auditFile
'' | Out-File -Append $auditFile

# ---------- combined CSV ----------
$COMBINED_CSV = Join-Path $AUDIT_DIR 'package-matrix.csv'
'Package Name,Current Version,Latest Version,Target Version,Status,Replacement,Last Update,Months Since Update,Risk Level,Breaking Changes,Migration Effort,Package Path' | Out-File $COMBINED_CSV

# ---------- analyzer.js (single-quoted here-string; no PowerShell parsing) ----------
$ANALYZER_JS = @'
const fs = require("fs");
const { execSync } = require("child_process");
function safe(s){ return String(s??"").replaceAll(","," ").replaceAll("\n"," ").trim(); }

const pkg = JSON.parse(fs.readFileSync("package.json","utf8"));
const deps = { ...(pkg.dependencies||{}), ...(pkg.devDependencies||{}) };
const results = [];
let highRiskCount=0, eolCount=0, supportedCount=0, errorCount=0;

const EOL_MAP = {
  "request":"axios, node-fetch, got",
  "moment":"date-fns, dayjs, luxon",
  "bower":"npm, yarn",
  "gulp":"webpack, rollup, vite",
  "node-sass":"sass, dart-sass",
  "tslint":"eslint",
  "protractor":"cypress, playwright",
  "karma":"jest, vitest"
};

for (const [name, cur] of Object.entries(deps)) {
  try {
    const raw = execSync(`npm view ${name} --json`, {encoding:"utf8",stdio:["ignore","pipe","pipe"]});
    const info = JSON.parse(raw);
    const latest = info.version || (Array.isArray(info.versions)?info.versions.at(-1):"UNKNOWN");
    const time = info.time || {};
    const lastStr = time[latest] || time.modified || time.created;
    const last = lastStr ? new Date(lastStr) : null;
    const monthsOld = last ? Math.round((Date.now()-last.getTime())/(1000*60*60*24*30)) : 999;

    let status="SUPPORTED", risk="LOW", repl="N/A", effort="Minor";
    for (const [eol,replList] of Object.entries(EOL_MAP)) {
      if (name.toLowerCase()===eol || name.toLowerCase().includes(eol)) {
        status="EOL"; risk="HIGH"; repl=replList; effort="Major - Code rewrite needed"; eolCount++; break;
      }
    }
    if (status==="SUPPORTED") {
      if (monthsOld>36){ status="LIKELY_EOL"; risk="HIGH"; repl="Research alternatives"; effort="Major - Investigation needed"; eolCount++; }
      else if (monthsOld>24){ status="POSSIBLY_EOL"; risk="MEDIUM"; repl="Monitor for alternatives"; effort="Medium - Test thoroughly"; }
      else if (monthsOld>12){ status="OUTDATED"; risk="MEDIUM"; effort="Medium - Check breaking changes"; }
    }
    if (risk==="HIGH") highRiskCount++;
    if (status==="SUPPORTED" && risk==="LOW") supportedCount++;

    results.push({
      packageName:name,
      currentVersion:String(cur).replace(/[\^~]/g,""),
      latestVersion:latest||"UNKNOWN",
      targetVersion:risk==="HIGH"?"REPLACE/INVESTIGATE":(latest||"UNKNOWN"),
      status, replacement:repl,
      lastUpdate:last?last.toISOString().split("T")[0]:"UNKNOWN",
      monthsSinceUpdate:monthsOld,
      riskLevel:risk,
      breakingChanges:"TBD",
      migrationEffort:effort
    });
  } catch(e){
    errorCount++; highRiskCount++;
    results.push({
      packageName:name,
      currentVersion:String(cur).replace(/[\^~]/g,""),
      latestVersion:"ERROR",
      targetVersion:"INVESTIGATE",
      status:"INVESTIGATION_NEEDED",
      replacement:"Manual research required",
      lastUpdate:"UNKNOWN",
      monthsSinceUpdate:"UNKNOWN",
      riskLevel:"HIGH",
      breakingChanges:"UNKNOWN",
      migrationEffort:"Unknown"
    });
  }
}

const totalPackages = Object.keys(deps).length;

fs.writeFileSync("package-analysis.json", JSON.stringify({
  summary:{ totalPackages, highRiskCount, eolCount, supportedCount, errorCount, analysisDate:new Date().toISOString() },
  packages:results
}, null, 2));

const csvLines = [
  "Package Name,Current Version,Latest Version,Target Version,Status,Replacement,Last Update,Months Since Update,Risk Level,Breaking Changes,Migration Effort"
];
for (const p of results) {
  csvLines.push([p.packageName,p.currentVersion,p.latestVersion,p.targetVersion,p.status,p.replacement,p.lastUpdate,p.monthsSinceUpdate,p.riskLevel,p.breakingChanges,p.migrationEffort].map(safe).join(","));
}
fs.writeFileSync("package-matrix.csv", csvLines.join("\n"));

const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Modernization Dashboard</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;background:#f5f7fb;padding:20px}
.container{background:#fff;border-radius:12px;padding:24px;max-width:1200px;margin:auto;border:1px solid #e5e7eb}
h1{margin:0 0 12px 0}
.timestamp{color:#6b7280;margin-bottom:18px}
.table{overflow-x:auto}
table{width:100%;border-collapse:collapse}
th,td{padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:left;font-size:14px}
th{background:#111827;color:#fff;position:sticky;top:0}
.badge{padding:4px 8px;border-radius:9999px;font-size:12px;display:inline-block}
.low{background:#e8faf0;color:#166534}
.medium{background:#fff7ed;color:#9a3412}
.high{background:#fce7f3;color:#9d174d}
</style></head>
<body><div class="container">
<h1>Modernization Dashboard</h1>
<div class="timestamp">Generated on ${new Date().toLocaleString()}</div>
<div class="table"><table>
<thead><tr>
<th>Package</th><th>Current</th><th>Latest</th><th>Target</th><th>Status</th><th>Risk</th><th>Replacement</th><th>Last Updated</th><th>Effort</th>
</tr></thead>
<tbody>
${results.map(p => `
<tr>
<td>${p.packageName}</td>
<td>${p.currentVersion}</td>
<td>${p.latestVersion}</td>
<td>${p.targetVersion}</td>
<td>${p.status}</td>
<td><span class="badge ${p.riskLevel.toLowerCase()}">${p.riskLevel}</span></td>
<td>${p.replacement}</td>
<td>${p.lastUpdate}</td>
<td>${p.migrationEffort}</td>
</tr>`).join("")}
</tbody></table></div>
</div></body></html>`;
fs.writeFileSync("modernization-dashboard.html", html);
console.log("Generated modernization-dashboard.html");
'@

# ---------- iterate packages ----------
$firstDir = $null
foreach ($pkg in $pkgFiles) {
  $dir = Split-Path $pkg.FullName -Parent
  if (-not $firstDir) { $firstDir = $dir }
  Write-Host ('[INFO] Analyzing: {0}' -f $dir)

  '=== CURRENT DEPENDENCIES {0} ===' -f $dir | Out-File -Append $auditFile
  Push-Location $dir
  try { npm list --depth=0 2>&1 | Out-File -Append $auditFile } catch {}
  '' | Out-File -Append $auditFile

  '=== OUTDATED PACKAGES {0} ===' -f $dir | Out-File -Append $auditFile
  try { npm outdated 2>&1 | Out-File -Append $auditFile } catch {}
  '' | Out-File -Append $auditFile

  '=== SECURITY VULNERABILITIES {0} ===' -f $dir | Out-File -Append $auditFile
  try { npm audit --audit-level=low 2>&1 | Out-File -Append $auditFile } catch {}
  '' | Out-File -Append $auditFile
  Pop-Location

  Push-Location $dir
  try {
    npm list --json 2>$null | Out-File -FilePath (Join-Path $AUDIT_DIR ('package-inventory-{0}.json' -f ($dir -replace '[\\/:*?""<>| ]','_')))
  } catch {
    '{}' | Out-File -FilePath (Join-Path $AUDIT_DIR ('package-inventory-{0}.json' -f ($dir -replace '[\\/:*?""<>| ]','_')))
  }

  $ANALYZER_JS | Out-File -FilePath (Join-Path $dir 'analyzer.cjs')
  node .\analyzer.cjs | Out-Null

  if (Test-Path (Join-Path $dir 'modernization-dashboard.html')) {
    Copy-Item (Join-Path $dir 'modernization-dashboard.html') `
      -Destination (Join-Path $AUDIT_DIR ('modernization-dashboard-{0}.html' -f ($dir -replace '[\\/:*?""<>| ]','_'))) -Force
  }

  if (Test-Path (Join-Path $dir 'package-matrix.csv')) {
    Get-Content (Join-Path $dir 'package-matrix.csv') | Select-Object -Skip 1 |
      ForEach-Object { '{0},{1}' -f $_, $dir } | Out-File -Append $COMBINED_CSV
    if (Test-Path (Join-Path $dir 'package-analysis.json')) {
      Copy-Item (Join-Path $dir 'package-analysis.json') `
        -Destination (Join-Path $AUDIT_DIR ('package-analysis-{0}.json' -f ($dir -replace '[\\/:*?""<>| ]','_'))) -Force
    }
  }
  Pop-Location
}

# ---------- optional smoke tests ----------
if (-not $SkipSmokeTests -and $firstDir) {
  $SAFE_TEST_COPY = Join-Path $AUDIT_DIR '_temp-build-copy'
  $null = New-Item -ItemType Directory -Path $SAFE_TEST_COPY -Force
  robocopy (Get-Location).Path $SAFE_TEST_COPY /E /XF *.log /XD node_modules .git > $null

  Add-Content $auditFile '=== NODE.JS COMPATIBILITY ==='
  $nvmExists = [bool](Get-Command nvm -ErrorAction SilentlyContinue)

  foreach ($v in 18,20) {
    $log = Join-Path $AUDIT_DIR ('node{0}-test.log' -f $v)
    Add-Content $auditFile ('Node {0} compatibility:' -f $v)
    if ($nvmExists) { nvm install $v | Out-Null; nvm use $v | Out-Null }
    Push-Location $SAFE_TEST_COPY
    try { npm ci *> $log } catch {}
    Pop-Location
    Get-Content $log -Tail 20 | Out-File -Append $auditFile
    Add-Content $auditFile ''
  }
}

# ---------- scans ----------
Add-Content $auditFile '=== FILEMAKER INTEGRATION ANALYSIS ==='
Get-ChildItem -Recurse -File -Include *.js,*.ts | Where-Object { $_.FullName -notmatch '\\node_modules\\|/node_modules/' } |
  ForEach-Object { if (Select-String -Path $_.FullName -SimpleMatch -Quiet -Pattern 'filemaker','fms','fmserver') { $_.FullName } } |
  Out-File -Append $auditFile
Add-Content $auditFile ''

Add-Content $auditFile '=== DB / CONNECT HINTS ==='
Get-ChildItem -Recurse -File -Include *.js,*.ts | Where-Object { $_.FullName -notmatch '\\node_modules\\|/node_modules/' } |
  ForEach-Object { if (Select-String -Path $_.FullName -SimpleMatch -Quiet -Pattern 'connect','database','db','sql') { $_.FullName } } |
  Out-File -Append $auditFile
Add-Content $auditFile ''

Add-Content $auditFile '=== API / ROUTES HINTS ==='
Get-ChildItem -Recurse -File -Include *.js,*.ts | Where-Object { $_.FullName -notmatch '\\node_modules\\|/node_modules/' } |
  ForEach-Object { if (Select-String -Path $_.FullName -SimpleMatch -Quiet -Pattern 'api','endpoint','route') { $_.FullName } } |
  Out-File -Append $auditFile

# ---------- summary numbers ----------
$TOTAL_PKGS = 0
if (Test-Path $COMBINED_CSV) { $TOTAL_PKGS = [Math]::Max(0, ((Get-Content $COMBINED_CSV).Length - 1)) }
$HIGH_COUNT = if (Test-Path $COMBINED_CSV) { @(Select-String -Path $COMBINED_CSV -Pattern ',HIGH(,|$)' -AllMatches).Count } else { 0 }
$EOL_COUNT  = if (Test-Path $COMBINED_CSV) { @(Select-String -Path $COMBINED_CSV -Pattern 'EOL' -AllMatches).Count } else { 0 }

# ---------- modernization-plan.md (formatted single-quoted here-string) ----------
$planT = @'
# FileMaker/Node.js Modernization Plan

## Executive Summary
Generated on: {0}

### Critical Findings
- Total packages analyzed: {1}
- High-risk packages: {2}
- EOL packages requiring replacement: {3}

### Recommended Action Plan
1. **Immediate**: Address HIGH risk security vulnerabilities
2. **Phase 1**: Update LOW risk packages with no breaking changes
3. **Phase 2**: Update MEDIUM risk packages with testing
4. **Phase 3**: Replace EOL packages with modern alternatives

### Next Steps
1. Review package-matrix.csv for detailed breakdown
2. Prioritize HIGH and MEDIUM risk packages
3. Create testing plan for each phase
4. Set up CI/CD pipeline for safe deployments
'@
$planOut = $planT -f (Get-Date), $TOTAL_PKGS, $HIGH_COUNT, $EOL_COUNT
$planOut | Set-Content -Encoding UTF8 -Path (Join-Path $AUDIT_DIR 'modernization-plan.md')

Write-Host ('[OK] Audit complete. Outputs in: {0}' -f $AUDIT_DIR)
Write-Host ' - package-matrix.csv                  (combined spreadsheet)'
Write-Host ' - audit-results.txt                   (logs, audits, scans)'
Write-Host ' - modernization-plan.md               (exec summary)'
Write-Host ' - modernization-dashboard-*.html      (dashboards per package dir)'
Write-Host ' - package-analysis-*.json             (per-package details)'
Write-Host ' - node18-test.log / node20-test.log   (if smoke tests ran)'
