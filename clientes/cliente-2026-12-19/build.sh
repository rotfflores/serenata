#!/bin/bash
# Versión de cliente: la Serenata Digital de siempre (copia propia en src/, ya separada de la principal) con la canción grabada cancion.mp3.
# No toca la página principal. Genera serenata-cliente.html (independiente) y prueba.html (con window.__t).
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
S="$AQUI/src"; C="$AQUI/src"
B64=$(mktemp); { printf "const PISTA_B64='"; base64 -w0 "$AQUI/cancion.mp3"; printf "';\n"; } > "$B64"
js() { printf "<script>\n(()=>{\n'use strict';\n"; cat "$S/03-musica.js" "$S/04-audio.js" "$B64" "$C/045-pista.js" "$S/05-escena.js" "$S/06-app.js" "$C/065-cliente.js"; [ -n "$1" ] && printf '%s\n' "$1"; printf "})();\n</script>\n"; }
RESET='<style>:root{color-scheme:dark;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>'
solo() { printf '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>Serenata Digital</title>\n<meta name="claude:search" content="Página de regalo tipo serenata mexicana: se abren las puertas del balcón, un trío toca una canción grabada y aparece una dedicatoria palabra por palabra. Escena nocturna animada con luna, papel picado, fuegos artificiales y flores. Incluye un estudio para escribir la dedicatoria y compartir el enlace.">\n%s\n' "$RESET"; cat "$S/01-head.html" | grep -v '^<title>\|^<meta name="claude:search"'; printf '</head>\n<body>\n'; cat "$S/02-body.html"; js "$1"; cat "$S/07-restaurar.html"; printf '</body>\n</html>\n'; }
solo > "$AQUI/serenata-cliente.html"
solo 'window.__t={Au,PISTA,Fx,Esc,comenzar,terminar,CANCIONES,estado,abrirForma,muestra,get datos(){return datos},get arr(){return arr},get corriendo(){return corriendo}};' > "$AQUI/prueba.html"
rm -f "$B64"; wc -c "$AQUI"/*.html
