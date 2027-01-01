#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NODE_PATH="$PWD/artifacts/tools/node_modules" FILM_PIXEL_RATIO=1.3333333333333333
source_dir=design/film/edition6
out=public/media/workbench-v3
delivery=artifacts/bright6/delivery
mkdir -p "$delivery" "$out" artifacts/bright6/review
node "$source_dir/mix.mjs"
encode() {
 BURN="$1" node "$source_dir/render.mjs" movie | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 2560x1440 -r 30 -i pipe:0 -i artifacts/bright6/master.wav -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p -g 45 -movflags +faststart -c:a aac -b:a 192k -metadata title="ZeroWall Science" -metadata:s:a:0 language=zho "$2"
 ffmpeg -v error -xerror -i "$2" -map 0:v -map 0:a -f null -
}
encode 0 "$out/science.mp4"
# A separate silent tour keeps playback opt-in and avoids downloading the full movie on page load.
ffmpeg -v error -y -i "$out/science.mp4" -filter_complex "
  [0:v]trim=start=1.57:end=4.08,setpts=PTS-STARTPTS[v0];
  [0:v]trim=start=5.34:end=6.65,setpts=PTS-STARTPTS[v1];
  [0:v]trim=start=14.2:end=18.22,setpts=PTS-STARTPTS[v2];
  [0:v]trim=start=22.52:end=24.38,setpts=PTS-STARTPTS[v3];
  [v0][v1][v2][v3]concat=n=4:v=1:a=0,scale=1600:900:flags=lanczos[out]" \
  -map "[out]" -an -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -movflags +faststart "$out/tour.mp4"
ffmpeg -v error -y -ss 0.75 -i "$out/tour.mp4" -frames:v 1 -q:v 2 "$out/tour.jpg"
ffmpeg -v error -y -i "$out/science.mp4" -vf 'scale=1920:1080:flags=lanczos' -c:v libx264 -crf 18 -preset fast -maxrate 4400k -bufsize 6000k -pix_fmt yuv420p -g 45 -movflags +faststart -c:a copy "$out/science-mobile.mp4"
ffmpeg -y -v error -i "$out/science.mp4" -i "$out/mul.vtt" -i "$out/zh.vtt" -i "$out/en.vtt" -map 0:v -map 0:a -map 1 -map 2 -map 3 -c copy -c:s mov_text -metadata:s:s:0 language=mul -metadata:s:s:1 language=zho -metadata:s:s:2 language=eng -metadata:s:s:0 handler_name=中英双语 -metadata:s:s:1 handler_name=中文 -metadata:s:s:2 handler_name=English -disposition:s:0 default -disposition:s:1 0 -disposition:s:2 0 -movflags +faststart "$delivery/ZeroWall-Science-1440p.mp4"
encode 1 "$delivery/ZeroWall-Science-1440p-CN-EN.mp4"
node "$source_dir/verify.mjs"
