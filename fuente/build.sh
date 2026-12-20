#!/bin/bash
# Une las piezas de src/ y la canción grabada (cancion.mp3, en base64) en una sola página.
# Genera ../serenata-digital.html (independiente, la que se publica) y prueba.html (con window.__t para pruebas).
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; S="$AQUI/src"
B64=$(mktemp); { printf "const PISTA_B64='"; base64 -w0 "$AQUI/cancion.mp3"; printf "';\n"; } > "$B64"
js() { printf "<script>\n(()=>{\n'use strict';\n"; cat "$S/03-musica.js" "$S/04-audio.js" "$B64" "$S/045-pista.js" "$S/05-escena.js" "$S/06-app.js" "$S/065-ajustes.js"; [ -n "$1" ] && printf '%s\n' "$1"; printf "})();\n</script>\n"; }
RESET='<style>:root{color-scheme:dark;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>'
solo() { printf '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>Serenata Digital</title>\n<meta name="claude:search" content="Página de regalo tipo serenata mexicana: se abren las puertas del balcón y cinco mariachis con trompeta y tuba tocan bajo una manta con el nombre de quien la recibe. Escena nocturna animada con luna, papel picado, fuegos artificiales al ritmo y flores; un mariachi entrega una carta y un ramo a la cámara. Incluye un estudio para escribir la dedicatoria y compartir el enlace.">\n<meta name="description" content="Una serenata bajo tu balcón, con mariachis, carta y flores.">\n%s\n' "$RESET"; grep -v '^<title>\|^<meta name="claude:search"' "$S/01-head.html"; printf '</head>\n<body>\n'; cat "$S/02-body.html"; js "$1"; cat "$S/07-restaurar.html"; printf '</body>\n</html>\n'; }
solo > "$AQUI/../serenata-digital.html"
solo 'window.__t={Au,PISTA,Fx,Esc,comenzar,terminar,CANCIONES,estado,abrirForma,muestra,get datos(){return datos},get arr(){return arr},get corriendo(){return corriendo}};' > "$AQUI/prueba.html"
rm -f "$B64"; wc -c "$AQUI/../serenata-digital.html" "$AQUI/prueba.html"
