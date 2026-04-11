#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# FitAccess — Asset Generator
# Requires ImageMagick: brew install imagemagick
#
# Usage: bash generate-assets.sh
# Output: apps/mobile/assets/icon.png
#         apps/mobile/assets/adaptive-icon.png
#         apps/mobile/assets/splash.png
# ─────────────────────────────────────────────────────────────────────────────

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$SCRIPT_DIR/assets"

mkdir -p "$OUT"

echo "Generating icon.png (1024×1024)..."
convert \
  -size 1024x1024 \
  xc:"#0f172a" \
  -fill "#6366f1" \
  -font DejaVu-Sans-Bold \
  -pointsize 580 \
  -gravity center \
  -annotate 0 "F" \
  "$OUT/icon.png"

echo "Generating adaptive-icon.png (1024×1024)..."
convert \
  -size 1024x1024 \
  xc:"#0f172a" \
  -fill "#6366f1" \
  -font DejaVu-Sans-Bold \
  -pointsize 580 \
  -gravity center \
  -annotate 0 "F" \
  "$OUT/adaptive-icon.png"

echo "Generating splash.png (2048×2048)..."
convert \
  -size 2048x2048 \
  xc:"#0f172a" \
  "$OUT/splash.png"

echo ""
echo "Done! Assets written to: $OUT"
echo "  icon.png          $(du -sh "$OUT/icon.png" | cut -f1)"
echo "  adaptive-icon.png $(du -sh "$OUT/adaptive-icon.png" | cut -f1)"
echo "  splash.png        $(du -sh "$OUT/splash.png" | cut -f1)"
