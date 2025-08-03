Param(
  [string]$Out = "C:\Temp\offline-inventory.json"
)
$apps = @()

# Example detections
try {
  $v = (ansible --version | Select-String -Pattern 'ansible \[?([\d\.]+)') | % { $_.Matches[0].Groups[1].Value }
  if ($v) { $apps += @{ vendorKey="redhat"; product="ansible-core"; version=$v } }
} catch {}

$osName = (Get-CimInstance Win32_OperatingSystem).Caption
$hostname = $env:COMPUTERNAME

$data = @{ hostname=$hostname; os=$osName; apps=$apps }
$data | ConvertTo-Json -Depth 4 | Out-File -FilePath $Out -Encoding utf8
Write-Host "Saved $Out"
