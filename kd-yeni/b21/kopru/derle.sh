#!/bin/sh
# eski rig'i (React/SVG) tek dosyaya derler: sh derle.sh
cd "$(dirname "$0")" && ../../../dizi-studio/node_modules/.bin/esbuild giris.tsx --bundle --format=esm --platform=node --jsx=automatic --alias:remotion=./golge/remotion.js --alias:@remotion/fonts=./bos.js --alias:@remotion/media-utils=./bos.js --alias:@remotion/three=./bos.js --external:react --external:react-dom --external:react-dom/server --external:react/jsx-runtime --outfile=rig.mjs --log-level=warning
