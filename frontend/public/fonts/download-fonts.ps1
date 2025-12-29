# PowerShell Script to Download Vazir Font Files
# Run this script from the frontend/public/fonts directory

$baseUrl = "https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/"
$fonts = @(
    "Vazir-Thin.woff2",
    "Vazir-Light.woff2", 
    "Vazir-Regular.woff2",
    "Vazir-Medium.woff2",
    "Vazir-Bold.woff2",
    "Vazir-Black.woff2"
)

Write-Host "Downloading Vazir Font Files..." -ForegroundColor Green

foreach ($font in $fonts) {
    $url = $baseUrl + $font
    $output = $font
    
    try {
        Write-Host "Downloading $font..." -ForegroundColor Yellow
        Invoke-WebRequest -Uri $url -OutFile $output -UseBasicParsing
        Write-Host "✓ $font downloaded successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "✗ Failed to download $font : $_" -ForegroundColor Red
    }
}

Write-Host "`nDownload complete!" -ForegroundColor Green
Write-Host "All font files should be in: $PWD" -ForegroundColor Cyan



