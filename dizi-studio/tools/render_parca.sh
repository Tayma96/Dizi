#!/usr/bin/env bash
# Uzun render'da tarayıcı işlemi zamanla yavaşlıyor (B19: 0,6 -> 4,7 sn/kare). Çözüm: görüntüyü N karelik dilimlerde,
# her dilimde YENİ işlemle sessiz render et; sesi ayrıca tek seferde çıkar; birleştir + -14 LUFS.
# Kullanım: bash tools/render_parca.sh <KompozisyonId> <bolum-id> [dilim=500]
set -euo pipefail
cd "$(dirname "$0")/.."
COMP="$1"; EP="$2"; N="${3:-500}"
BEX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
BX=(); [ -x "$BEX" ] && BX=(--browser-executable="$BEX")
PR="{\"episodeId\":\"$EP\",\"part\":0}"
D="out/dilim-$EP"; rm -rf "$D"; mkdir -p "$D" ../bolumler
SRC=src/index.ts
TOP=$(npx remotion compositions "${BX[@]}" "$SRC" --props="$PR" 2>/dev/null | awk -v c="$COMP" '$1==c{print $4}' | head -1)
[ -n "$TOP" ] || { echo "kare sayısı okunamadı"; exit 1; }
echo "$EP: $TOP kare, dilim $N"
npx remotion render "${BX[@]}" "$SRC" "$COMP" "$D/ses.aac" --codec=aac --props="$PR" >/dev/null 2>&1
: > "$D/liste.txt"; i=0
for ((a=0; a<TOP; a+=N)); do
  b=$(( a+N-1 < TOP-1 ? a+N-1 : TOP-1 ))
  t0=$(date +%s)
  npx remotion render "${BX[@]}" "$SRC" "$COMP" "$D/v$i.mp4" --muted --gl=swangle --concurrency=4 --frames=$a-$b --props="$PR" >/dev/null 2>&1
  echo "  dilim $a-$b: $(( $(date +%s)-t0 )) sn"
  echo "file 'v$i.mp4'" >> "$D/liste.txt"; i=$((i+1))
done
ffmpeg -y -v error -f concat -safe 0 -i "$D/liste.txt" -i "$D/ses.aac" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest "../bolumler/$EP.mp4"
ls -la "../bolumler/$EP.mp4"
