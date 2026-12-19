param([switch]$Forget)
$ErrorActionPreference = 'Stop'
# Windows PowerShell can inherit an incompatible PowerShell 7 module path from npm.
$env:PSModulePath = "$PSHOME\Modules"
if ($env:OS -ne 'Windows_NT') { throw 'This setup is Windows only.' }
$folder = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'AegirsNet'
$file = Join-Path $folder 'sandbox.dpapi'
if ($Forget) {
  if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file }
  Write-Host 'Removed the locally saved Sandbox credential. Stop any running Sandbox service too.'
  exit
}
Write-Host 'Use the Sandbox access token of a dedicated US Square test application only.'
$secret = Read-Host 'Sandbox access token' -AsSecureString
try {
  if ($secret.Length -lt 16) { throw 'Missing or incomplete token. No change made.' }
  [void][System.IO.Directory]::CreateDirectory($folder)
  [System.IO.File]::WriteAllText($file, (ConvertFrom-SecureString -SecureString $secret))
  Write-Host 'Saved with Windows user protection outside Git. No request has been sent.'
} finally {
  $secret.Dispose()
}
