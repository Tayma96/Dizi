#!/usr/bin/env bash
# Kırmızı Düğme B1: kanca + açılış + devam → bolumler/kd-01.mp4 (altyazı gömülü, −14 LUFS, <90 MB)
# Kullanım: bash tools/kd_b1_birlestir.sh <aci.mp4> <devam.mp4> <cikis.mp4>
set -euo pipefail
cd "$(dirname "$0")/.."
ACI="$1"; DEV="$2"; OUT="$3"
KANCA=../ornekler/kd-kanca-sahne.mp4
ASS=$(mktemp --suffix=.ass)
KS=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$KANCA")
AS=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$ACI")
python3 tools/kd_altyazi.py "$ASS" --kanca "$KS" --acilis "$AS" --kurgu "${KURGU:-public/episodes/kd-b1-kurgu2.json}" >/dev/null
norm="scale=1080:1920,fps=30,setsar=1,format=yuv420p"
anorm="aresample=48000,aformat=channel_layouts=stereo"
ffmpeg -loglevel error -y -i "$KANCA" -i "$ACI" -i "$DEV" -filter_complex \
 "[0:v]$norm[v0];[1:v]$norm[v1];[2:v]$norm[v2];[0:a]$anorm[a0];[1:a]$anorm[a1];[2:a]$anorm[a2];[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a];[v]subtitles=$ASS[vs];[a]loudnorm=I=-14:TP=-1.5:LRA=11[an]" \
 -map "[vs]" -map "[an]" -c:v libx264 -preset slow -crf 23 -maxrate 2600k -bufsize 5200k -c:a aac -b:a 160k -ar 48000 -movflags +faststart "$OUT"
rm -f "$ASS"
ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ls -la "$OUT"
