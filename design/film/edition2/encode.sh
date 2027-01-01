#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NODE_PATH="$PWD/artifacts/tools/node_modules" FILM_PIXEL_RATIO=1.3333333333333333
node design/film/edition2/mix.mjs
node design/film/edition2/render.mjs movie | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 2560x1440 -r 30 -i pipe:0 -i artifacts/v2/master.wav -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p -g 60 -movflags +faststart -c:a aac -b:a 192k public/media/fieldnotes-v2/science.mp4
