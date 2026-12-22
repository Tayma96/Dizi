#!/usr/bin/env bash
# Hızlı render: kareleri küçük dilimlere böl, dilimleri PARALEL ve her biri YENİ tarayıcı işlemiyle render et.
# Neden (B19, 14 Aralık 2026): darboğaz tek iş parçacıklı GPU işlemi (swangle, %98 tek çekirdek; renderer'lar %10 boşta) ve
# uzun işlemde zamanla yavaşlama (0,6 -> 4,7 sn/kare). 4 ayrı render = 4 GPU işlemi = 4 çekirdek.
# Dilimler mkv + kayıpsız PCM sesle (birleştirmede kayma/tık yok); sonra birleştir + -14 LUFS.
# (Ayrı --codec=aac ses render'ı her kareyi yine çiziyor: kullanma.)
# Kullanım: bash tools/render_parca.sh <KompozisyonId> <bolum-id> [dilim=150] [paralel=4] [baslangic_kare=0] [bitis_kare=son] [cikis_adi=<bolum-id>]
# bitis_kare verilirse yalnız o aralık çizilir ve birleştirilir (ör. tek parça kontrolü); dilimler ayrı klasörde tutulur.
# Var olan dilim dosyaları (v_XXXXX.mkv) korunur: yarıda kalan render kaldığı yerden sürer (baslangic_kare ile).
set -euo pipefail
cd "$(dirname "$0")/.."
COMP="$1"; EP="$2"; N="${3:-150}"; J="${4:-4}"; BAS="${5:-0}"; SON="${6:-}"; CIK="${7:-$EP}"
BEX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
BXA=""; [ -x "$BEX" ] && BXA="--browser-executable=$BEX"
PR="{\"episodeId\":\"$EP\",\"part\":0}"
D="out/dilim-$CIK"; mkdir -p "$D" ../bolumler
npx remotion bundle src/index.ts --out-dir="$D/bundle" >/dev/null 2>&1
TOP=$(npx remotion compositions $BXA "$D/bundle" --props="$PR" 2>/dev/null | awk -v c="$COMP" '$1==c{print $4}' | head -1)
[ -n "$TOP" ] || { echo "kare sayısı okunamadı"; exit 1; }
[ -n "$SON" ] && [ "$SON" -lt "$TOP" ] && TOP=$((SON+1))
echo "$EP: $TOP kare, dilim $N, paralel $J, başlangıç $BAS"
t0=$(date +%s)
for ((a=BAS; a<TOP; a+=N)); do b=$(( a+N-1 < TOP-1 ? a+N-1 : TOP-1 )); echo "$a $b"; done |
  xargs -P "$J" -L 1 bash -c 'f=$(printf "%s/v_%05d.mkv" "'"$D"'" $0); [ -f "$f" ] && exit 0; npx remotion render '"$BXA"' "'"$D"'/bundle" "'"$COMP"'" "$f.tmp.mkv" --audio-codec=pcm-16 --gl=swangle --concurrency=1 --frames=$0-$1 --props='"'$PR'"' >/dev/null 2>&1 && mv "$f.tmp.mkv" "$f" && echo "  dilim $0-$1 tamam"'
echo "  süre: $(( $(date +%s)-t0 )) sn"
ls "$D"/v_*.mkv | sort | sed "s|^$D/|file '|; s|\$|'|" > "$D/liste.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$D/liste.txt" -map 0:v -map 0:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "../bolumler/$CIK.mp4"
ls -la "../bolumler/$CIK.mp4"
