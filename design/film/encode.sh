#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
export NODE_PATH="$PWD/artifacts/tools/node_modules"
out=public/media/fieldnotes-v1
mkdir -p "$out" artifacts/film
raw=(-y -v error -f rawvideo -pix_fmt rgba -s 1920x1080 -r 24 -i pipe:0)
avc=(-c:v libx264 -pix_fmt yuv420p -preset fast -movflags +faststart)
if [[ $1 == teaser ]]; then
  node design/film/teaser.mjs | ffmpeg "${raw[@]}" -an -vf scale=1280:720 "${avc[@]}" -crf 25 "$out/teaser.mp4" -an -vf crop=1120:1080:800:0,scale=672:648 "${avc[@]}" -crf 28 "$out/teaser-sm.mp4"
  node -e "require('sharp')('artifacts/film/hero.png').webp({quality:88}).toFile('$out/poster.webp')"
else
  node design/film/edit.mjs
  node design/film/render.mjs full | ffmpeg "${raw[@]}" -i artifacts/film/source/master.wav "${avc[@]}" -crf 18 -c:a aac -b:a 192k "$out/science.mp4"
fi
