#!/usr/bin/env bash
# Original intro wordmark, reflowed for a square Android launcher icon.
set -euo pipefail
cd "$(dirname "$0")"
res=app/src/main/res/drawable-nodpi
# Centered logo inside the adaptive icon safe area; no tiny club crests or subtitle.
magick -size 512x512 xc:none -gravity center \
  -font Roboto-Bold -pointsize 134 -kerning -6 -fill '#FFFFFF' -annotate +0-53 SHL \
  -pointsize 58 -kerning -2 -annotate +27+57 NSIDER \
  -gravity northwest -fill none -stroke '#E7C56D' -strokewidth 4 -draw 'circle 156,313 156,336' \
  -gravity center -stroke none -fill '#E7C56D' -font Roboto-Bold-Italic -pointsize 43 -kerning 0 -annotate -100+57 I \
  -strip -define png:compression-level=9 PNG32:"$res/ic_launcher_foreground.png"
magick -size 512x512 -define gradient:center=256,179 'radial-gradient:#283E5B-#101C30' \
  "$res/ic_launcher_foreground.png" -compose over -composite -strip -define png:compression-level=9 PNG24:"$res/ic_launcher.png"
