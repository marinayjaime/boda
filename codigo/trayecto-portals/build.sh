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

# 4. versión para la web (codigo/public/video): la cabecera. Panel cuadrado, sin la fecha ni «Mallorca» (van en HTML,
#    al lado), con el arranque (?intro=1: la foto de Marina y Jaime aparece, se queda quieta y se desvanece; entonces
#    empieza la película) y un fundido final a papel para que el bucle no dé un salto. La película dura
#    INTRO.pre + FILM.end (time.js): si cambian, el fundido (st = duración - 0.75) y la lámina (duración - 1.0) van
#    con ellos. Los primeros 3 s (la foto: fotogramas 0-74) se codifican con más calidad (`zones`): con la calidad
#    del resto, la foto salía blanda. La foto se prepara con `python3 tools/foto.py <original>`.
WEB="$P/../public/video"
mkdir -p "$WEB"
node core/render/video.mjs "$P" --fps 24 --workers 5 --q 'panel=1&intro=1' --size 1200x1200 --out "$P/out/cabecera.mp4"
ffmpeg -nostdin -y -loglevel error -i "$P/out/cabecera.mp4" -vf "fade=t=out:st=37.5:d=0.7:color=0xF5EEDE,scale=$CS" $ENC -crf 30 -x264-params "zones=0,48,q=24/49,74,q=27" "$WEB/cabecera.mp4"
ffmpeg -nostdin -y -loglevel error -ss 37.25 -i "$P/out/cabecera.mp4" -frames:v 1 -update 1 -q:v 3 "$WEB/cabecera.jpg"

# 5. la finca ya dibujada, en su sitio del mapa y sin rótulos, imagen fija 4:3 (línea de tiempo de «Un sí junto al mar…»)
node core/render/still.mjs "$P" 27.0 --q 'panel=1&notext=1' --size 1200x1200 --prefix sitio_ --out "$P/out"
ffmpeg -nostdin -y -loglevel error -i "$P/out/sitio_27.0.jpg" -vf "crop=1200:900:0:90" -q:v 3 "$WEB/finca.jpg"

# 6) Las escenas sueltas para la línea de tiempo de la web, sobre papel en blanco, 4:3.
#    ?escena=ermita: la ermita sin la costa ni el mar del mapa, imagen fija (sustituye a la del paso 5; la finca sigue
#    saliendo de allí).
node core/render/still.mjs "$P" 31.0 --q "panel=1&notext=1&escena=ermita" --size 1200x1200 --prefix "ermita_" --out "$P/out"
ffmpeg -nostdin -y -loglevel error -i "$P/out/ermita_31.0.jpg" -vf "crop=1200:900:0:150" -q:v 3 "$WEB/ermita.jpg"
#    ?escena=bus (18:00, el autobús por la costa: pasan veleros y saltan delfines) y ?escena=noche (03:30, la vuelta:
#    veleros dormidos y la luna reflejada en el mar): vídeos en bucle sin costura de 12 s (escenas.js), con su primer
#    fotograma como imagen fija (póster, y lo que se ve sin movimiento).
#    ?escena=hotel (hotel.js): la finca de frente, con la piscina y un coche que llega, para «Alojamiento».
for e in bus noche hotel; do
  node core/render/video.mjs "$P" --fps 24 --workers 5 --q "panel=1&notext=1&escena=$e" --size 1200x1200 --out "$P/out/$e.mp4"
  ffmpeg -nostdin -y -loglevel error -i "$P/out/$e.mp4" -vf "crop=1200:900:0:150,scale=960:720:flags=lanczos:$CS" $ENC -crf 29 "$WEB/$e.mp4"
  ffmpeg -nostdin -y -loglevel error -i "$P/out/$e.mp4" -frames:v 1 -update 1 -vf "crop=1200:900:0:150" -q:v 3 "$WEB/$e.jpg"
done

echo "Hecho: $P/de-portals-a-alaro.mp4"
