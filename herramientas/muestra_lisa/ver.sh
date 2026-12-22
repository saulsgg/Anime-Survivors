#!/bin/bash
# ver.sh NOMBRE t1,t2,...  [columnas] -> hoja con esos momentos
S=/tmp/claude-0/s/688946436424/scratchpad; rm -rf $S/v; node $(dirname $0)/captura.js cuadros $S/v $2 || exit 1
C=${3:-6}; N=$(ls $S/v | wc -l); ffmpeg -v error -y -pattern_type glob -i "$S/v/*.png" -vf "scale=${4:-330}:-1,tile=${C}x$(( (N+C-1)/C )):padding=4" -frames:v 1 $S/$1.png
