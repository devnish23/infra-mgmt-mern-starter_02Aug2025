Param(
  [switch]$Fix = $false,
  [string]$OutputPath = "C:\Temp\cis_windows_results.json"
)
$results = @()
# Example check: Ensure Windows Update service is running
$svc = Get-Service -Name wuauserv -ErrorAction SilentlyContinue
$passed = $svc.Status -eq 'Running'
$results += @{ id = "1.0.1"; title = "Windows Update Service running"; passed = $passed; evidence = $svc.Status }
if ($Fix -and -not $passed) { Start-Service -Name wuauserv }

$data = @{
  benchmark = "CIS"
  os = (Get-CimInstance Win32_OperatingSystem).Caption
  profile = "level1_member"
  results = $results
}
$data | ConvertTo-Json -Depth 4 | Out-File -FilePath $OutputPath -Encoding utf8
Write-Host "Results saved to $OutputPath"
