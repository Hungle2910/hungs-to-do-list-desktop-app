$ErrorActionPreference = "Stop"

$RepoDir = Resolve-Path (Join-Path $PSScriptRoot "..")
$ExePath = Join-Path $RepoDir "dist\win-unpacked\Hung's To Do List.exe"
$IconPath = Join-Path $RepoDir "assets\app-icon.ico"

if (-not (Test-Path $ExePath)) {
  throw "Cannot find $ExePath. Run npm run build first."
}

$Desktop = [Environment]::GetFolderPath("Desktop")
$ShortcutPath = Join-Path $Desktop "Hung's To Do List.lnk"
$Shell = New-Object -ComObject WScript.Shell
$Shortcut = $Shell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $ExePath
$Shortcut.WorkingDirectory = Split-Path $ExePath
if (Test-Path $IconPath) {
  $Shortcut.IconLocation = $IconPath
} else {
  $Shortcut.IconLocation = "$ExePath,0"
}
$Shortcut.Description = "Open Hung's To Do List"
$Shortcut.Save()

Write-Host "Created desktop shortcut: $ShortcutPath"
