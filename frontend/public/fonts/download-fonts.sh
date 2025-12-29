#!/bin/bash
# Bash Script to Download Vazir Font Files
# Run this script from the frontend/public/fonts directory

BASE_URL="https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/"

FONTS=(
    "Vazir-Thin.woff2"
    "Vazir-Light.woff2"
    "Vazir-Regular.woff2"
    "Vazir-Medium.woff2"
    "Vazir-Bold.woff2"
    "Vazir-Black.woff2"
)

echo "Downloading Vazir Font Files..."

for font in "${FONTS[@]}"; do
    URL="${BASE_URL}${font}"
    echo "Downloading $font..."
    curl -L -o "$font" "$URL" && echo "✓ $font downloaded successfully" || echo "✗ Failed to download $font"
done

echo ""
echo "Download complete!"
echo "All font files should be in: $(pwd)"



