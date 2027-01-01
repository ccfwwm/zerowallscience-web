#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NODE_PATH="$PWD/artifacts/tools/node_modules" FILM_PIXEL_RATIO=1.3333333333333333
dir=design/film/edition8
root=artifacts/research8
out=$root/web
node "$dir/prepare.mjs"
audio="$root/work/mix.wav"
if [[ -n "${STUDIO_WAV:-}" ]]; then
  ffmpeg -y -v error -i "$STUDIO_WAV" -i "$root/recording/score.wav" -filter_complex '[0:a]loudnorm=I=-16:LRA=8:TP=-2,apad,atrim=0:120[v];[1:a]volume=-14dB[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9' -ar 48000 -ac 2 "$audio"
else
  voice=artifacts/sync12/delivery/ZeroWall-Science-Mandarin.wav
  if [[ ! -s "$voice" || ! -s artifacts/sync12/speech.json ]]; then python3 "$dir/narrate.py"; fi
  cmp "$dir/speech.json" artifacts/sync12/speech.json
  ffmpeg -nostdin -y -v error -i "$voice" -i "$root/recording/score.wav" -filter_complex "
    [0:a]pan=stereo|c0=c0|c1=c0[v];
    [1:a]asplit[lead][tail];
    [lead]atrim=8.45:16.45,asetpts=PTS-STARTPTS,afade=in:d=0.24[intro];
    [tail]atrim=6,asetpts=PTS-STARTPTS[score];
    [intro][score]acrossfade=d=2:c1=qsin:c2=qsin,
      acompressor=threshold=0.06:ratio=2.5:attack=45:release=400:makeup=1.8,
      volume='0.19+0.18*clip((7-t)/3,0,1)+0.26*clip((t-115.6)/1.45,0,1)':eval=frame[bg];
    [v][bg]amix=inputs=2:normalize=0:duration=first,
      alimiter=limit=0.86:level=false:attack=4:release=90,atrim=duration=120[m]" \
    -map "[m]" -ar 48000 -ac 2 "$audio"
fi
encode() {
  BURN="$1" node "$dir/render.mjs" movie | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 2560x1440 -r 30 -i pipe:0 -i "$audio" \
   -c:v libx264 -crf 17 -preset fast -threads 6 -pix_fmt yuv420p -g 45 -movflags +faststart \
   -c:a aac -metadata:s:a:0 language=zho -b:a 192k -metadata title="ZeroWall Science · 研究工作流" "$2"
}
master="$root/work/full.mp4"
encode 0 "$master"
echo 'encoding web preview'
ffmpeg -y -v error -i "$master" -filter_complex "
 [0:v]trim=start=0:end=1.65,setpts=PTS-STARTPTS[a];
 [0:v]trim=start=4.25:end=7.48,setpts=PTS-STARTPTS[b];
 [0:v]trim=start=12.65:end=15.47,setpts=PTS-STARTPTS[c];
 [0:v]trim=start=44.52:end=47.44,setpts=PTS-STARTPTS[d];
 [0:v]trim=start=93.49:end=95.38,setpts=PTS-STARTPTS[e];
 [a][b][c][d][e]concat=n=5:v=1:a=0,scale=1920:1080:flags=lanczos[o]" \
 -map "[o]" -an -c:v libx264 -crf 19 -preset fast -pix_fmt yuv420p -movflags +faststart "$out/tour.mp4"
ffmpeg -y -v error -ss 0.65 -i "$out/tour.mp4" -frames:v 1 -q:v 2 "$out/tour.jpg"
node "$dir/render.mjs" poster "$out/tour.webp"
echo 'encoding adaptive sizes'
ffmpeg -y -v error -i "$master" -i "$audio" -map 0:v -map 1:a -c:v libx264 -preset fast -crf 19 -maxrate 1690k -bufsize 2400k -pix_fmt yuv420p -g 30 -movflags +faststart -c:a aac -metadata:s:a:0 language=zho -b:a 144k "$out/science.mp4"
ffmpeg -y -v error -i "$master" -i "$audio" -map 0:v -map 1:a -vf 'scale=1920:1080:flags=lanczos' -c:v libx264 -preset fast -crf 20 -maxrate 1160k -bufsize 1700k -pix_fmt yuv420p -g 30 -movflags +faststart -c:a aac -metadata:s:a:0 language=zho -b:a 128k "$out/science-mobile.mp4"
echo 'web ready'
ffmpeg -y -v error -i "$master" -i "$out/mul.vtt" -i "$out/zh.vtt" -i "$out/en.vtt" -map 0:v -map 0:a -map 1 -map 2 -map 3 -c copy -c:s mov_text -metadata:s:s:0 language=mul -metadata:s:s:0 handler_name=中英双语 -metadata:s:s:1 language=zho -metadata:s:s:1 handler_name=中文 -metadata:s:s:2 language=eng -metadata:s:s:2 handler_name=English -disposition:s:0 default -disposition:s:1 0 -disposition:s:2 0 -movflags +faststart "$root/delivery/ZeroWall-Science-120s-tracks.mp4"
encode 1 "$root/delivery/ZeroWall-Science-120s-CN-EN.mp4"
echo 'masters ready'
for f in "$root/delivery"/*.mp4 "$out"/*.mp4;do ffmpeg -v error -xerror -i "$f" -map 0:v -map '0:a?' -f null -; done
