$ErrorActionPreference = "Stop"

$RepoDir = Resolve-Path (Join-Path $PSScriptRoot "..")
$TaskName = "Hung's To Do List Reminder App"
$Time = "08:00"
$ElectronCmd = Join-Path $RepoDir "node_modules\.bin\electron.cmd"
$BuiltExe = Join-Path $RepoDir "dist\win-unpacked\Hung's To Do List.exe"

if (Test-Path $BuiltExe) {
  $Execute = $BuiltExe
  $Argument = $null
} elseif (Test-Path $ElectronCmd) {
  $Execute = $ElectronCmd
  $Argument = "."
} else {
  throw "Cannot find built app or Electron command. Run npm install first."
}

if ($Argument) {
  $Action = New-ScheduledTaskAction -Execute $Execute -Argument $Argument -WorkingDirectory $RepoDir
} else {
  $Action = New-ScheduledTaskAction -Execute $Execute -WorkingDirectory $RepoDir
}
$Trigger = New-ScheduledTaskTrigger -Daily -At $Time
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -StartWhenAvailable

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $Action `
  -Trigger $Trigger `
  -Settings $Settings `
  -Description "Open Hung's To Do List every morning so desktop todo reminders can run." `
  -Force

Write-Host "Created scheduled task '$TaskName' at $Time."

