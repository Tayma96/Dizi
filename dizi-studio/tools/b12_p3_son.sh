#!/usr/bin/env bash
# 7/24 B11 P3: render sonrası "göğüs kamerası" gerçekçiliği (yalnız gerçekçi bölüm: k2/k3/k4) + −14 LUFS (iki geçişli loudnorm).
# Kullanım: bash tools/b12_p3_son.sh out/724-12-p3.mp4 ../bolumler/724-12-p3.mp4
set -euo pipefail
GIR=${1:-out/724-12-p3.mp4}
CIK=${2:-../bolumler/724-12-p3.mp4}
A=18.55   # T_K2 (rüyanın gerçekçi + tepki bölümü)
B=32.75   # T_UY
EN="enable='between(t,$A,$B)'"
VF="lenscorrection=k1=-0.07:k2=-0.015:$EN,rgbashift=rh=3:bh=-3:gv=1:$EN,noise=alls=9:allf=t:$EN,eq=contrast=1.06:gamma=0.97:$EN"
# iki geçişli loudnorm: önce ölç
OLC=$(ffmpeg -hide_banner -i "$GIR" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$OLC" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['input_i'])")
mtp=$(echo "$OLC" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['input_tp'])")
mlra=$(echo "$OLC" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['input_lra'])")
mth=$(echo "$OLC" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['input_thresh'])")
moff=$(echo "$OLC" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['target_offset'])")
ffmpeg -v error -y -i "$GIR" -vf "$VF" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$mi:measured_TP=$mtp:measured_LRA=$mlra:measured_thresh=$mth:offset=$moff:linear=true" -ar 48000 "$CIK"
echo "tamam $CIK"
