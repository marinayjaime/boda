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

# 4. versiones para la web (codigo/public/video)
WEB="$P/../public/video"
mkdir -p "$WEB"
ffmpeg -nostdin -y -loglevel error -i "$P/out/horizontal.mp4" -vf "scale=1280:720:flags=lanczos:$CS" $ENC -crf 23 "$WEB/trayecto.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/out/vertical.mp4" -vf "scale=720:1280:flags=lanczos:$CS" $ENC -crf 23 "$WEB/trayecto-vertical.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/poster.jpg" -vf scale=1280:720:flags=lanczos -q:v 3 "$WEB/trayecto.jpg"
ffmpeg -nostdin -y -loglevel error -i "$P/poster-vertical.jpg" -vf scale=720:1280:flags=lanczos -q:v 3 "$WEB/trayecto-vertical.jpg"
# 5. portada de la web: la isla dibujándose a pantalla completa (9 s, sin rótulos; el título va en HTML)
node core/render/video.mjs "$P" --fps 24 --workers 5 --q 'hero=1' --out "$P/out/portada.mp4"
node core/render/video.mjs "$P" --fps 24 --workers 5 --q 'hero=1' --size 1080x2160 --out "$P/out/portada-vertical.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/out/portada.mp4" -vf "scale=$CS" $ENC -crf 24 "$WEB/portada.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/out/portada-vertical.mp4" -vf "scale=$CS" $ENC -crf 24 "$WEB/portada-vertical.mp4"
ffmpeg -nostdin -y -loglevel error -sseof -0.2 -i "$WEB/portada.mp4" -frames:v 1 -update 1 -q:v 3 "$WEB/portada.jpg"
ffmpeg -nostdin -y -loglevel error -sseof -0.2 -i "$WEB/portada-vertical.mp4" -frames:v 1 -update 1 -q:v 3 "$WEB/portada-vertical.jpg"
echo "Hecho: $P/de-portals-a-alaro.mp4"
