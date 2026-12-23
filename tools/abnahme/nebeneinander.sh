#!/bin/sh
# Setzt zwei Aufnahmen aus aufnahme.js nebeneinander (gleicher Ablauf, gleiche Zeiten) und beschriftet sie.
# Aufruf: sh tools/abnahme/nebeneinander.sh <links.mp4> <rechts.mp4> <ziel.mp4> [titel links] [titel rechts]
A=$1; B=$2; O=$3; TA=${4:-vorher}; TB=${5:-nachher}
F=/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf
[ -f "$F" ] || F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
T="fontfile=$F:fontcolor=0xFCF8F5:fontsize=19:x=(w-text_w)/2:y=15"
ffmpeg -y -loglevel error -i "$A" -i "$B" -filter_complex "\
[0:v]pad=iw+12:ih+48:0:48:color=0x252321,drawtext=$T:text='$TA'[l];\
[1:v]pad=iw:ih+48:0:48:color=0x252321,drawtext=$T:text='$TB'[r];\
[l][r]hstack=inputs=2[v]" -map "[v]" -an -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart "$O" \
  && echo "$O · $(( $(wc -c < "$O") / 1024 )) kB"
