@echo off
REM Batch file to download Vazir fonts on Windows
REM Run this from the frontend/public/fonts directory

echo Downloading Vazir Font Files...
echo.

REM Download using PowerShell
powershell -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $baseUrl = 'https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/'; $fonts = @('Vazir-Thin.woff2', 'Vazir-Light.woff2', 'Vazir-Regular.woff2', 'Vazir-Medium.woff2', 'Vazir-Bold.woff2', 'Vazir-Black.woff2'); foreach ($font in $fonts) { $url = $baseUrl + $font; try { Write-Host 'Downloading' $font '...' -ForegroundColor Yellow; Invoke-WebRequest -Uri $url -OutFile $font -UseBasicParsing; Write-Host 'Successfully downloaded' $font -ForegroundColor Green } catch { Write-Host 'Failed to download' $font -ForegroundColor Red } } }"

echo.
echo Done!
pause



