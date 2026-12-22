#!/bin/sh
# K=4 G=300 sh kon.sh cikti.jpg A1:1 A2:2 … : her kareyi ayrı çizer (4 kol), tek sayfada birleştirir
o=$1; shift; i=0; fs=""; for a in "$@"; do f=$(printf "%s.%03d.jpg" "$o" $i); fs="$fs $f"; echo "$f $a"; i=$((i+1)); done | xargs -P 4 -L 1 node kontak.mjs; node birlestir.mjs $o ${K:-4} $(ls $o.*.jpg)
