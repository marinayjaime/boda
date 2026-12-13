#!/bin/sh
# Reconstruye la película entera:  sh build.sh
# Necesita la biblioteca de render (Node + Chromium + ffmpeg) en LIB.
LIB=/Users/jaime/lemo-opuscar
set -e
P="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$P/out"
cd "$LIB"

# 1. comprobación de lectura de los textos (falla si alguno dura poco)
node core/render/readcheck.mjs "$P"
node core/render/readcheck.mjs "$P" --size 1080x1920

# 2. render (sin audio)
node core/render/video.mjs "$P" --fps 24 --workers 5 --out "$P/out/horizontal.mp4"
node core/render/video.mjs "$P" --fps 24 --workers 5 --size 1080x1920 --out "$P/out/vertical.mp4"

# 3. entregables. Los fotogramas salen en rango completo (JPEG); se pasan a vídeo estándar
#    (rango limitado, BT.709, etiquetado) para que el papel tenga el mismo color en todos los navegadores.
ENC="-an -c:v libx264 -preset slow -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart"
CS="in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709"
ffmpeg -nostdin -y -loglevel error -i "$P/out/horizontal.mp4" -vf "scale=$CS" $ENC -crf 17 "$P/de-portals-a-alaro.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/out/vertical.mp4" -vf "scale=$CS" $ENC -crf 17 "$P/de-portals-a-alaro-vertical.mp4"
node core/render/still.mjs "$P" 31.9 --out "$P/out/poster"
node core/render/still.mjs "$P" 31.9 --size 1080x1920 --out "$P/out/poster-v"
cp "$P/out/poster/t_31.9.jpg" "$P/poster.jpg"
cp "$P/out/poster-v/t_31.9.jpg" "$P/poster-vertical.jpg"

# 4. versión para la web (codigo/public/video): la cabecera. Panel cuadrado, sin la fecha ni «Mallorca»
#    (van en HTML, al lado), con un fundido final a papel para que el bucle no dé un salto.
WEB="$P/../public/video"
mkdir -p "$WEB"
node core/render/video.mjs "$P" --fps 24 --workers 5 --q 'panel=1' --size 1200x1200 --out "$P/out/cabecera.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/out/cabecera.mp4" -vf "fade=t=out:st=31.25:d=0.7:color=0xF5EEDE,scale=$CS" $ENC -crf 28 "$WEB/cabecera.mp4"
ffmpeg -nostdin -y -loglevel error -ss 31.0 -i "$P/out/cabecera.mp4" -frames:v 1 -update 1 -q:v 3 "$WEB/cabecera.jpg"

# 5. los dos sitios (sección «Un sí junto al mar…»): la ermita y la finca dibujándose, sin rótulos, cada una en su recorte 4:3
node core/render/video.mjs "$P" --fps 24 --workers 5 --q 'panel=1&notext=1' --size 1200x1200 --out "$P/out/sitios.mp4"
ffmpeg -nostdin -y -loglevel error -ss 5.0 -t 7.7 -i "$P/out/sitios.mp4" -vf "crop=1200:900:0:60,fade=t=in:st=0:d=0.35:color=0xF5EEDE,fade=t=out:st=7.1:d=0.6:color=0xF5EEDE,scale=800:600:$CS" $ENC -crf 26 "$WEB/ermita.mp4"
ffmpeg -nostdin -y -loglevel error -ss 19.45 -t 7.85 -i "$P/out/sitios.mp4" -vf "crop=1200:900:0:90,fade=t=in:st=0:d=0.35:color=0xF5EEDE,fade=t=out:st=7.25:d=0.6:color=0xF5EEDE,scale=800:600:$CS" $ENC -crf 26 "$WEB/finca.mp4"
ffmpeg -nostdin -y -loglevel error -ss 12.4 -i "$P/out/sitios.mp4" -frames:v 1 -update 1 -vf "crop=1200:900:0:60,scale=800:600" -q:v 3 "$WEB/ermita.jpg"
ffmpeg -nostdin -y -loglevel error -ss 27.0 -i "$P/out/sitios.mp4" -frames:v 1 -update 1 -vf "crop=1200:900:0:90,scale=800:600" -q:v 3 "$WEB/finca.jpg"

echo "Hecho: $P/de-portals-a-alaro.mp4"
