param(
  [string]$Sales = "",
  [string]$Games = "",
  [switch]$DryRun,
  [switch]$Yes
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

# Python 実行ファイルの自動検出（Anaconda優先）
$AnacondaPython = Join-Path $env:USERPROFILE "anaconda3\python.exe"
if (Test-Path $AnacondaPython) {
  $PythonExe = $AnacondaPython
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
  $PythonExe = "python"
} else {
  Write-Host "[エラー] Python が見つかりませんでした。" -ForegroundColor Red
  exit 1
}

# デフォルトのCSVパス（import/sales.csv, import/games.csv）
if (-not $Sales) {
  $DefaultSales = Join-Path $Root "import\sales.csv"
  if (Test-Path $DefaultSales) { $Sales = $DefaultSales }
}
if (-not $Games) {
  $DefaultGames = Join-Path $Root "import\games.csv"
  if (Test-Path $DefaultGames) { $Games = $DefaultGames }
}

if (-not $Sales -and -not $Games) {
  Write-Host "取り込むCSVファイルが見つかりません。" -ForegroundColor Yellow
  Write-Host "import\sales.csv または import\games.csv にファイルを置いてから再実行してください。"
  exit 1
}

$ScriptPath = Join-Path $Root "scripts\import_csv.py"
$ArgsList = @($ScriptPath)
if ($Sales) { $ArgsList += @("--sales", $Sales) }
if ($Games) { $ArgsList += @("--games", $Games) }

# まずはドライラン（事前チェック＆プレビュー）
Write-Host "=== 1. CSVチェック・変換プレビュー ===" -ForegroundColor Cyan
& $PythonExe @ArgsList --dry-run
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($DryRun) { exit 0 }

if (-not $Yes) {
  $Confirm = Read-Host "`nこの内容で Supabase に登録・更新しますか？ (y/N)"
  if ($Confirm -notin @("y", "Y", "yes", "YES")) {
    Write-Host "登録をキャンセルしました。" -ForegroundColor Yellow
    exit 0
  }
}

Write-Host "`n=== 2. Supabase へ登録実行 ===" -ForegroundColor Green
& $PythonExe @ArgsList
exit $LASTEXITCODE
