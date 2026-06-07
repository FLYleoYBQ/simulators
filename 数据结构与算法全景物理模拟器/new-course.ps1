# 一键创建新课程模拟器项目
# 用法：powershell -File new-course.ps1 -Name "MySQL深度解析"

param(
    [Parameter(Mandatory=$true, HelpMessage="新课程名称（会作为目录名）")]
    [string]$Name
)

$templateDir = $PSScriptRoot
$parentDir = Split-Path -Parent $templateDir
$targetDir = Join-Path $parentDir $Name

if (Test-Path $targetDir) {
    Write-Host "目录已存在: $targetDir" -ForegroundColor Red
    exit 1
}

Write-Host "正在创建新课程项目..." -ForegroundColor Cyan

# 复制模板
Copy-Item -Path $templateDir -Destination $targetDir -Recurse -Exclude "new-course.ps1"

# 替换 index.html 中的标题占位符
$indexPath = Join-Path $targetDir "index.html"
$content = Get-Content $indexPath -Raw -Encoding UTF8
$content = $content -replace "\{\{课程名称\}\}", $Name
Set-Content -Path $indexPath -Value $content -Encoding UTF8

Write-Host ""
Write-Host "✓ 项目已创建: $targetDir" -ForegroundColor Green
Write-Host ""
Write-Host "下一步：" -ForegroundColor Yellow
Write-Host "  1. 修改 data.js - 定义模块和知识点"
Write-Host "  2. 修改 index.html - 调整模块标签"
Write-Host "  3. 写 simulators.js - 实现各知识点的模拟动画"
Write-Host "  4. 写 minisim.js - 实现前置知识小模拟器"
Write-Host "  5. 写 knowledgemap.js - 整理故事和图表"
Write-Host ""
Write-Host "详细说明见: $targetDir\README.md" -ForegroundColor Cyan
