#!/bin/bash
# Preserve the project's approved, voiced overview up to the report, and its wordmark.
set -euo pipefail
cd "$(dirname "$0")/../../.."
ffmpeg -nostdin -v error -y -i artifacts/bright6/delivery/ZeroWall-Science-1440p-CN-EN.mp4 \
  -filter_complex "
 [0:v]trim=end_frame=636,setpts=PTS-STARTPTS[a];
 [0:v]trim=start_frame=733,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.2333[b];
 [a][b]concat=n=2:v=1:a=0,scale=1920:1080:flags=lanczos[v];
 [0:a]atrim=end=21.2,asetpts=PTS-STARTPTS,afade=out:st=21.13:d=0.07[c];
 [0:a]atrim=start=24.5:end=26,asetpts=PTS-STARTPTS,afade=in:d=0.07,apad=pad_dur=0.3[d];
 [c][d]concat=n=2:v=0:a=1[m]" -map '[v]' -map '[m]' -t 23 \
  -c:v libx264 -preset fast -crf 19 -maxrate 2600k -bufsize 3200k -pix_fmt yuv420p -g 30 -movflags +faststart -c:a aac -b:a 144k \
  artifacts/research8/web/overview.mp4
